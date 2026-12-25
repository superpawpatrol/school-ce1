import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { replay } from '../../server/storage/repositories/receipts.js'
test('I1-07 • même clé et même intention, une création, conflit sur corps différent', async (t) => {
  const { call, login, db } = await server(t)
  await login()
  const headers = { 'idempotency-key': 'rejeu' }
  const add = (body) => call('profiles', 'POST', body, headers)
  const first = await add({ firstName: 'Lina', avatar: 'renard' })
  assert.equal(first.status, 201)
  const second = await add({ avatar: 'renard', firstName: 'Lina' })
  assert.equal(second.status, first.status)
  assert.deepEqual(first.data, second.data)
  assert.equal((await add({ firstName: 'Milo' })).status, 409)
  assert.equal(
    db
      .prepare("SELECT count(*) FROM profiles WHERE role='child'")
      .pluck()
      .get(),
    1,
  )
})
test('I1-07 • une panne ne laisse ni reçu ni mutation', async (t) => {
  const { db } = await server(t)
  const ctx = {
    actor: { id: 'test' },
    db,
    key: 'test',
    req: { headers: { 'idempotency-key': 'k' }, method: 'PATCH' },
    path: '/api/profiles',
    body: {},
  }
  assert.throws(
    () =>
      replay(ctx, () => {
        db.exec('UPDATE profiles SET enabled=0')
        throw Error('panne')
      }),
    /panne/,
  )
  assert.equal(db.prepare('SELECT sum(enabled) FROM profiles').pluck().get(), 2)
  assert.equal(
    db.prepare('SELECT count(*) FROM request_receipts').pluck().get(),
    0,
  )
})

import { returning, solution } from '../helpers/fixtures.js'
test('I2-12 • panne avant étoile, aucun résultat ni reçu partiel', async (t) => {
  const s = await server(t),
    c = await returning(s)
  const row = (await c.start()).data
  const answer = solution(s.db, row.itemId)
  s.db.exec(
    "CREATE TRIGGER panne BEFORE INSERT ON profile_rewards BEGIN SELECT RAISE(ABORT,'Panne simulée'); END",
  )
  const headers = { 'idempotency-key': 'after-failure' }
  assert.equal((await c.answer(row, answer, headers)).status, 500)
  for (const table of ['attempts', 'profile_rewards'])
    assert.equal(
      s.db
        .prepare('select count(*) from ' + table)
        .pluck()
        .get(),
      0,
    )
  assert.equal(
    s.db
      .prepare(
        "select count(*) from request_receipts where request_key='after-failure'",
      )
      .pluck()
      .get(),
    0,
  )
  assert.equal(
    s.db.prepare('select result from session_items').pluck().get(),
    null,
  )
  s.db.exec('DROP TRIGGER panne')
  assert.equal((await c.answer(row, answer, headers)).status, 201)
})
test('I5-04 • panne après débit avant reçu, aucun changement', async (t) => {
  const s = await server(t),
    c = await returning(s)
  const { finish } = await import('../helpers/fixtures.js')
  await finish(s, c, 'calculation.tables', 7)
  const wallet = async () => (await s.call('rewards?profileId=' + c.id)).data
  const before = await wallet()
  s.db.exec(
    "CREATE TRIGGER refus BEFORE INSERT ON request_receipts BEGIN SELECT RAISE(ABORT,'Panne simulée'); END",
  )
  assert.equal(
    (await s.call('rewards', 'POST', { rewardId: 'hat' })).status,
    500,
  )
  assert.deepEqual(await wallet(), before)
})
