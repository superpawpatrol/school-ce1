import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { returning, finish, solution } from '../helpers/fixtures.js'
test('I2-03/04 • bornes, conflit, pause, reprise et abandon', async (t) => {
  const s = await server(t),
    c = await returning(s)
  for (const n of [4, 9, 5.5])
    assert.equal((await c.start('numbers.compare', n)).status, 422)
  const { data: first } = await c.start('reading.pronoun', 8)
  assert.equal((await c.start()).data.error.sessionId, first.id)
  assert.equal((await c.step(first, 'next')).status, 409)
  assert.equal((await c.step(first, 'complete')).status, 409)
  const audio = (await c.step(first, 'target_audio')).data
  const hint = (await c.step(audio, 'hint')).data
  const paused = (await c.step(hint, 'pause')).data
  assert.equal(paused.state, 'paused')
  assert.equal((await c.answer(paused, { choice: 'o1' })).status, 409)
  const open = (await s.call('sessions?state=open&profileId=' + c.id)).data
  assert.deepEqual(open.items, [paused])
  const resumed = (await c.step(paused, 'resume')).data
  assert.equal(resumed.screen, 'hint')
  assert.equal(resumed.itemId, first.itemId)
  assert.equal((await s.call('exercises/' + first.itemId)).data.aid, 'both')
  const a = await c.answer(resumed, solution(s.db, resumed.itemId))
  assert.equal(a.data.result, 'assisted')
  const end = (
    await c.step({ ...resumed, revision: a.data.revision }, 'abandon')
  ).data
  assert.equal(end.stars, 1)
  assert.equal(end.coinsGranted, 0)
  assert.equal((await c.step(end, 'resume')).status, 409)
})
test('I2-14 G10-b/c • accord, choix volontaire, pause, temps partiel et retrait adulte', async (t) => {
  const s = await server(t),
    c = await returning(s, true)
  const zen = (await c.start()).data
  assert.equal(zen.mode, 'zen')
  await c.step(zen, 'abandon')
  const begin = () => c.start('calculation.tables', 5, 'fluency')
  const first = (await begin()).data
  s.advance(2000)
  const pause = (await c.step(first, 'pause')).data
  s.advance(240000)
  const resumed = (await c.step(pause, 'resume')).data
  assert.equal(resumed.timedMs, 2000)
  const partial = (await c.step(resumed, 'zen')).data
  assert.equal(partial.timing, 'partial')
  await c.step(partial, 'abandon')
  const active = (await begin()).data
  s.advance(3500)
  await s.login()
  const revoke = await s.call('settings', 'PATCH', {
    profileId: c.id,
    revision: 2,
    fluencyAllowed: false,
  })
  assert.equal(revoke.data.interruptedSessionId, active.id)
  const fresh = (await s.call('sessions/' + active.id)).data
  assert.equal(fresh.mode, 'zen')
  assert.equal(fresh.timedMs, 3500)
  assert.equal(fresh.itemId, active.itemId)
  await s.call('profiles/' + c.id + '/select', 'POST')
  await c.step(fresh, 'abandon')
  assert.equal((await begin()).status, 403)
})
test('I2-15 • 5 et 8 questions, QCM, rangement, saisie, clôtures rejouées', async (t) => {
  const s = await server(t),
    c = await returning(s)
  for (const [skill, size, types] of [
    ['numbers.compare', 5, ['choice', 'order']],
    ['calculation.tables', 8, ['integer']],
    ['reading.pronoun', 8, ['choice', 'multiChoice', 'text']],
  ]) {
    const row = await finish(s, c, skill, size)
    assert.deepEqual(new Set(row.types), new Set(types))
    assert.equal(row.stars, size)
    assert.equal(row.coinsGranted, size)
    assert.equal((await c.step(row, 'complete')).status, 409)
  }
  assert.equal(s.db.prepare('SELECT count(*) FROM attempts').pluck().get(), 21)
})
test('I2-08 T01-b • une erreur au rang 3 sur 6 ne déclenche pas la clôture après 5 minutes', async (t) => {
  const s = await server(t),
    c = await returning(s)
  let row = (await c.start('calculation.tables', 6)).data
  for (let i = 0; i < 2; i++) {
    row.revision = (
      await c.answer(row, solution(s.db, row.itemId))
    ).data.revision
    row = (await c.step(row, 'next')).data
  }
  for (let i = 0; i < 21; i++) {
    s.advance(15000)
    await c.step(row, 'heartbeat')
  }
  row.revision = (await c.answer(row, { value: 901 })).data.revision
  const paused = (await c.step(row, 'pause')).data
  const fresh = (await c.step(paused, 'resume')).data
  assert.equal(fresh.position, 3)
  assert.equal(fresh.size, 6)
  assert.equal(fresh.activeMs, 315000)
  assert.equal(fresh.stars, 2)
  assert.equal(fresh.screen, 'hint')
  assert.equal(fresh.timedMs, 0)
})
