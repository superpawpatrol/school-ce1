import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { learner, solution } from '../helpers/fixtures.js'
test('I2-09 T02 • erreur, nouvel essai aidé et rejeu après coupure', async (t) => {
  const s = await server(t),
    c = await learner(s),
    row = (await c.start()).data
  assert.equal((await c.answer(row, { value: '' })).status, 422)
  assert.equal(s.db.prepare('select count(*) from attempts').pluck().get(), 0)
  const first = (await c.answer(row, { value: 900 })).data
  assert.ok(first.hint && !first.explanation)
  assert.equal(first.terminal, false)
  row.revision = first.revision
  const answer = solution(s.db, row.itemId)
  const headers = { 'idempotency-key': 'retry' }
  const second = (await c.answer(row, answer, headers)).data
  assert.equal(second.result, 'assisted')
  assert.deepEqual((await c.answer(row, answer, headers)).data, second)
  row.revision = second.revision
  assert.equal((await c.answer(row, answer)).status, 409)
  assert.equal(s.db.prepare('SELECT count(*) FROM attempts').pluck().get(), 2)
  assert.equal(
    s.db.prepare('SELECT count(*) FROM profile_rewards').pluck().get(),
    1,
  )
})
test('I2-10 T02-c • deux erreurs, correction retrouvée et rang inchangé', async (t) => {
  const s = await server(t),
    c = await learner(s),
    row = (await c.start()).data
  for (let i = 1; i <= 2; i++) {
    const a = (await c.answer(row, { value: 900 })).data
    row.revision = a.revision
    assert.equal(a.ordinal, i)
  }
  const q = (await s.call('exercises/' + row.itemId)).data
  assert.ok(q.explanation)
  assert.equal(q.result, 'review')
  assert.equal((await s.call('sessions/' + row.id)).data.position, 1)
})
test('I2-09 T02-b • 8 + 5, réponse 12, passage par 10 et réussite aidée', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const row = (await c.start()).data
  const { calculation } =
    await import('../../server/pedagogy/math/calculation.js')
  const draws = [7, 4]
  const item = calculation(() => draws.shift(), 1, 1)
  const { evaluation, ...question } = item
  s.db
    .prepare('UPDATE session_items SET snapshot_json=? WHERE id=?')
    .run(JSON.stringify({ public: question, evaluation }), row.itemId)
  assert.equal(question.stimulus.text, '8 + 5 = □')
  const first = (await c.answer(row, { value: 12 })).data
  assert.match(first.hint, /10/)
  const second = (
    await c.answer({ ...row, revision: first.revision }, { value: 13 })
  ).data
  assert.equal(second.result, 'assisted')
  assert.equal(second.ordinal, 2)
})
