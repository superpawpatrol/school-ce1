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
