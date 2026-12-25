import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { learner, finish, solution } from '../helpers/fixtures.js'
import { midnight } from '../../server/services/dashboard.js'
test('G08-a/b/d G09-a • statut global, filtres, preuves et journal paginé', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const path = 'dashboard?profileId=' + c.id
  const key = 'numbers.compare'
  const check = async (extra = '') => {
    const r = await s.call(path + '&skillId=' + key + extra)
    assert.equal(r.status, 200, JSON.stringify(r.data))
    return r.data
  }
  assert.equal((await s.call(path)).status, 403)
  await s.login()
  assert.equal((await check()).skills[0].status, 'unassessed')
  assert.equal((await s.call(path + '&domain=fr')).data.skills.length, 29)
  const select = () => s.call('profiles/' + c.id + '/select', 'POST')
  await select()
  await finish(s, c, key, 8)
  await s.login()
  assert.equal((await check()).skills[0].status, 'learning')
  await select()
  let current = (await c.start(key)).data
  for (let i = 0; i < 3; i++) {
    current.revision = (
      await c.answer(current, solution(s.db, current.itemId))
    ).data.revision
    current = (await c.step(current, i === 2 ? 'pause' : 'next')).data
  }
  await s.login()
  const full = await check()
  const skill = full.skills[0]
  assert.equal(skill.status, 'acquired')
  assert.equal(skill.proofs.length, 5)
  assert.ok(skill.proofs.every((p) => p.at))
  const past = (await check('&from=1969-12-30&to=1970-01-01')).skills[0]
  assert.deepEqual(past.evidence, skill.evidence)
  assert.equal(past.status, 'acquired')
  assert.equal(past.counts.independent, 0)
  const page = await check('&limit=1')
  const second = await check('&limit=1&cursor=' + page.nextCursor)
  assert.deepEqual([...page.sessions, ...second.sessions], full.sessions)
  assert.equal(second.nextCursor, null)
  for (const arg of [
    '&limit=0',
    '&from=2026-02-31',
    '&domain=zz',
    '&cursor=x',
    '&domain=math&domain=fr',
  ])
    assert.equal((await s.call(path + arg)).status, 422)
  const id = full.sessions.find((x) => x.state === 'completed').id
  const detail = (await s.call('sessions/' + id)).data
  assert.equal(detail.items.length, 8)
  assert.equal(detail.items[0].version, 2)
  assert.ok(detail.items[0].explanation)
  assert.doesNotMatch(
    JSON.stringify(detail),
    /expected|snapshot_json|evaluation"/,
  )
  const journal = (await s.call('attempts?sessionId=' + id)).data
  assert.equal(journal.items.length, 8)
  assert.ok(
    journal.items.every((x) => x.ordinal === 1 && x.outcome === 'correct'),
  )
  await select()
  assert.equal((await s.call('attempts?sessionId=' + id)).status, 403)
  await s.call('profiles/login', 'POST', { adultId: 'other', code: '104972' })
  for (const url of [path, 'sessions/' + id, 'attempts?sessionId=' + id])
    assert.equal((await s.call(url)).status, 404)
})
test('G03-c G08-c • variantes insuffisantes, révision sans pénalité et durée hors pause', async (t) => {
  const s = await server(t),
    c = await learner(s)
  s.db.exec(
    "UPDATE exercises SET published=0 WHERE skill_id='reading.pronoun' AND id<>'f02-1-v1'",
  )
  let row = (await c.start('reading.pronoun')).data
  for (let i = 0; i < 3; i++) {
    row.revision = (
      await c.answer(row, solution(s.db, row.itemId))
    ).data.revision
    row = (await c.step(row, 'next')).data
  }
  await c.step(row, 'abandon')
  row = (await c.start('numbers.compare')).data
  s.advance(2000)
  row = (await c.step(row, 'pause')).data
  s.advance(60000)
  row = (await c.step(row, 'resume')).data
  for (let i = 0; i < 2; i++) {
    const { choice, order } = solution(s.db, row.itemId)
    const wrong = choice
      ? { choice: choice === 's0' ? 's1' : 's0' }
      : { order: order.reverse() }
    for (let j = 0; j < 2; j++)
      row.revision = (await c.answer(row, wrong)).data.revision
    row = (await c.step(row, i ? 'abandon' : 'next')).data
  }
  s.advance(7 * 86400000)
  await s.login()
  const { skills, sessions } = (await s.call('dashboard?profileId=' + c.id))
    .data
  const fr = skills.find((k) => k.id === 'reading.pronoun')
  assert.ok(fr.limitedVariants)
  assert.equal(fr.evidence.length, 1)
  assert.equal(skills.find((k) => k.id === 'numbers.compare').status, 'review')
  assert.equal(sessions.find((x) => x.id === row.id).activeMs, 2000)
})
test('G08 • dates civiles de Paris', () => {
  assert.equal(midnight('2026-03-29'), '2026-03-28T23:00:00.000Z')
  assert.equal(midnight('2026-03-30'), '2026-03-29T22:00:00.000Z')
})
test('T03-b G07 • une nouvelle correction ne change pas la preuve consultée', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const row = (await c.start('reading.pronoun')).data
  const res = await c.answer(row, solution(s.db, row.itemId))
  const { default: entries } = await import(
    '../../db/seed/french/reading.json',
    { with: { type: 'json' } }
  )
  const entry = structuredClone(entries[0])
  entry.spec.evaluation.explanation = 'Une nouvelle explication.'
  const { publish } =
    await import('../../server/storage/repositories/catalog.js')
  publish(s.db, { ...entry, id: 'updated', version: 2 })
  assert.equal((await s.call('sessions/' + row.id)).data.items, undefined)
  await s.login()
  const proof = (await s.call('sessions/' + row.id)).data.items[0]
  assert.equal(proof.version, 1)
  assert.equal(proof.explanation, res.data.explanation)
  assert.notEqual(proof.explanation, entry.spec.evaluation.explanation)
})
