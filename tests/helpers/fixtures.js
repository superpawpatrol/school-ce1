import { createAdult } from '../../server/scripts/create-adult.js'
export const login = { adultId: 'test', code: '653801' }
export function adults(db) {
  createAdult(db, login.adultId, 'Test', login.code)
  createAdult(db, 'other', 'Autre', '104972')
}

import assert from 'node:assert/strict'
export async function learner(s, fluency = false) {
  await s.login()
  const { id } = await s.create()
  const admin = s.credentials()
  if (fluency)
    assert.equal(
      (
        await s.call('settings', 'PATCH', {
          profileId: id,
          revision: 1,
          fluencyAllowed: true,
        })
      ).status,
      200,
    )
  assert.equal((await s.call('profiles/' + id + '/select', 'POST')).status, 200)
  return {
    id,
    admin,
    start: (skillId = 'calculation.tables', size = 5, mode = 'zen') =>
      s.call('sessions', 'POST', { skillId, size, mode }),
    step: (row, action, headers) =>
      s.call(
        'sessions/' + row.id,
        'PATCH',
        { action, revision: row.revision },
        headers,
      ),
    answer: (row, answer, headers) =>
      s.call(
        'attempts',
        'POST',
        {
          sessionId: row.id,
          itemId: row.itemId,
          revision: row.revision,
          answer,
        },
        headers,
      ),
  }
}
export function solution(db, id) {
  const {
    public: item,
    evaluation: { expected },
  } = JSON.parse(
    db
      .prepare('SELECT snapshot_json FROM session_items WHERE id=?')
      .pluck()
      .get(id),
  )
  switch (item.type) {
    case 'choice':
      return { choice: expected }
    case 'multiChoice':
      return { choices: expected }
    case 'integer':
      return { value: expected }
    case 'text':
      return { text: expected }
    case 'order': {
      const options = item.interaction.options.slice()
      return {
        order: expected.map(
          (n) =>
            options.splice(
              options.findIndex((o) => Number(o.label) === n),
              1,
            )[0].id,
        ),
      }
    }
  }
}
export async function finish(s, client, skillId, size) {
  let row = (await client.start(skillId, size)).data
  const types = []
  for (let i = 1; i <= size; i++) {
    assert.equal(row.position, i)
    const q = (await s.call('exercises/' + row.itemId)).data
    types.push(q.type)
    const attempt = await client.answer(row, solution(s.db, row.itemId))
    assert.equal(attempt.status, 201, JSON.stringify(attempt.data))
    assert.equal(attempt.data.result, 'independent')
    row.revision = attempt.data.revision
    if (i < size) row = (await client.step(row, 'next')).data
  }
  const headers = { 'idempotency-key': 'close-' + row.id }
  const completed = await client.step(row, 'complete', headers)
  assert.equal(completed.status, 200)
  assert.deepEqual(
    (await client.step(row, 'complete', headers)).data,
    completed.data,
  )
  return { ...completed.data, types }
}
