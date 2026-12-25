import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { returning, solution } from '../helpers/fixtures.js'
test('I2-09 T02-a/d • erreur, nouvel essai aidé et rejeu après coupure', async (t) => {
  const s = await server(t),
    c = await returning(s),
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
test('I2-10 T02-c G04-b • deux erreurs, correction retrouvée et rang inchangé', async (t) => {
  const s = await server(t),
    c = await returning(s),
    row = (await c.start()).data
  for (let i = 1; i <= 2; i++) {
    const a = (await c.answer(row, { value: 900 })).data
    row.revision = a.revision
    assert.equal(a.ordinal, i)
  }
  const q = (await s.call('exercises/' + row.itemId)).data
  assert.ok(q.explanation)
  assert.equal(q.result, 'review')
  const wallet = (await s.call('rewards?profileId=' + c.id)).data
  assert.equal(wallet.stars, 1)
  assert.equal(wallet.coins, 0)
  assert.equal((await s.call('sessions/' + row.id)).data.position, 1)
})
test('I2-09 T02-b • 8 + 5, réponse 12, passage par 10 et réussite aidée', async (t) => {
  const s = await server(t),
    c = await returning(s)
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
test('F01 F03-a/b • consigne neutre, cible aidée et reprise du texte identique', async (t) => {
  const s = await server(t),
    c = await returning(s)
  for (const [skill, audio, result] of [
    ['reading.sounds', false, 'independent'],
    ['reading.sounds', true, 'audio_only'],
    ['reading.inference', true, 'assisted'],
  ]) {
    let row = (await c.start(skill)).data
    const text = (await s.call('exercises/' + row.itemId)).data.stimulus.text
    if (audio) row = (await c.step(row, 'target_audio')).data
    row = (await c.step(row, 'pause')).data
    row = (await c.step(row, 'resume')).data
    assert.equal(
      (await s.call('exercises/' + row.itemId)).data.stimulus.text,
      text,
    )
    const res = (await c.answer(row, solution(s.db, row.itemId))).data
    assert.equal(res.result, result)
    const d = JSON.parse(
      s.db
        .prepare('select decision_json from session_items where id=?')
        .pluck()
        .get(row.itemId),
    )
    assert.equal(d.eligible, result !== 'audio_only')
    await c.step({ ...row, revision: res.revision }, 'abandon')
  }
})
test('F04-a/b • accents en NFC et réécoutes sans essai ni aide', async (t) => {
  const s = await server(t),
    c = await returning(s)
  let row = (await c.start('spelling.dictation')).data
  assert.equal((await c.answer(row, { text: ' ' })).status, 422)
  const first = (await c.answer(row, { text: 'ecole' })).data
  assert.match(first.guidance, /accent/)
  assert.equal(first.terminal, false)
  const next = (
    await c.answer(
      { ...row, revision: first.revision },
      { text: ' e\u0301cole ' },
    )
  ).data
  assert.equal(next.result, 'assisted')
  row = (await c.step({ ...row, revision: next.revision }, 'next')).data
  for (let i = 0; i < 2; i++) row = (await c.step(row, 'target_audio')).data
  assert.equal(
    s.db
      .prepare('SELECT count(*) FROM attempts WHERE item_id=?')
      .pluck()
      .get(row.itemId),
    0,
  )
  const chat = (await c.answer(row, { text: 'chat' })).data
  assert.equal(chat.result, 'independent')
})
test('F03-c G09-b • dépôt, droits, grille unique datée, ancien palier et gains', async (t) => {
  const s = await server(t),
    c = await returning(s)
  let row = (await c.start('reading.oral')).data
  const list = () => s.call('sessions?state=pending&profileId=' + c.id)
  const rubric = { accuracy: true, expression: true, punctuation: true }
  const send = (itemId, revision, grid = rubric, headers) =>
    s.call(
      'attempts/observations',
      'POST',
      { revision, itemId, rubric: grid },
      headers,
    )
  assert.equal((await c.answer(row, { text: 'ok' })).status, 409)
  assert.equal((await list()).status, 403)
  for (let i = 0; i < 5; i++) {
    if (i === 4) row = (await c.step(row, 'target_audio')).data
    row = (await c.step(row, 'submit_observation')).data
    assert.equal(row.pending, i + 1)
    assert.equal((await c.step(row, 'submit_observation')).status, 409)
    assert.equal((await send(row.itemId, row.revision)).status, 403)
    if (i < 4) row = (await c.step(row, 'next')).data
  }
  row = (await c.step(row, 'complete')).data
  assert.equal(row.pending, 5)
  assert.equal(row.coinsGranted, 5)
  await s.call('profiles/login', 'POST', { adultId: 'other', code: '104972' })
  assert.equal((await send(row.itemId, row.revision)).status, 404)
  assert.equal((await list()).status, 404)
  await s.login()
  const items = (await list()).data.items
  assert.equal(items.length, 5)
  assert.equal(
    (await send(items[0].itemId, row.revision, { accuracy: true })).status,
    422,
  )
  let revision = row.revision
  for (const [index, { itemId }] of items.entries()) {
    const headers = { 'idempotency-key': 'observation-' + index }
    const r = await send(itemId, revision, rubric, headers)
    assert.equal(r.status, 201)
    assert.deepEqual(
      (await send(itemId, revision, rubric, headers)).data,
      r.data,
    )
    revision = r.data.revision
    assert.equal((await send(itemId, revision)).status, 409)
    assert.equal(r.data.observerId, 'test')
    assert.equal(r.data.result, index === 4 ? 'audio_only' : 'independent')
    assert.ok(Number.isFinite(Date.parse(r.data.evaluatedAt)))
    const decision = JSON.parse(
      s.db
        .prepare('SELECT decision_json FROM session_items WHERE id=?')
        .pluck()
        .get(itemId),
    )
    assert.deepEqual(decision.rubric, rubric)
    assert.equal(decision.eligible, index < 3)
    if (index === 3) assert.equal(decision.reason, 'late_level')
  }
  assert.equal((await list()).data.items.length, 0)
  const final = (await s.call('sessions/' + row.id)).data
  assert.equal(final.stars, 5)
  assert.equal(final.pending, 0)
  assert.equal(s.db.prepare('SELECT count(*) FROM attempts').pluck().get(), 0)
})
