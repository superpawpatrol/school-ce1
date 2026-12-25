import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { learner, finish } from '../helpers/fixtures.js'
test('I2-03 • catalogue privé, une seule présentation et deux lectures identiques', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const catalog = await s.call('exercises?profileId=' + c.id + '&domain=math')
  assert.equal(catalog.data.items.length, 22)
  const { data: session } = await c.start('numbers.compare')
  const read = async () => (await s.call('exercises/' + session.itemId)).data
  const item = await read()
  assert.deepEqual(item, await read())
  assert.equal(item.type, 'choice')
  assert.equal(
    s.db.prepare('select count(*) from session_items').pluck().get(),
    1,
  )
  await s.login()
  await s.call('profiles/login', 'POST', { adultId: 'other', code: '104972' })
  assert.equal((await s.call('exercises/' + session.itemId)).status, 404)
  assert.equal((await s.call('sessions/' + session.id)).status, 404)
})
test('I2-03 • catalogue vide sans séance résiduelle', async (t) => {
  const s = await server(t),
    c = await learner(s)
  s.db.exec('UPDATE exercises SET published=0')
  assert.equal((await c.start()).status, 409)
  assert.equal(s.db.prepare('SELECT count(*) FROM sessions').pluck().get(), 0)
})
test('I3-23 • terminer les 22 défis via HTTP et vérifier les gains', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const catalog = (await s.call('exercises?profileId=' + c.id + '&domain=math'))
    .data
  for (const { skillId } of catalog.items) {
    const completed = await finish(s, c, skillId, 5)
    assert.equal(completed.state, 'completed', skillId)
  }
  const wallet = (await s.call('rewards?profileId=' + c.id)).data
  assert.equal(wallet.stars, 110)
  assert.equal(wallet.coins, 110)
})
test('G02-a/b G04-a • chaque monde ouvre sa première mission et une correction suffit pour avancer', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const map = async (domain) =>
    (await s.call('exercises?profileId=' + c.id + '&domain=' + domain)).data
      .items
  for (const domain of ['math', 'fr'])
    assert.deepEqual(
      (await map(domain)).filter((x) => x.unlocked).map((x) => x.skillId),
      [domain === 'fr' ? 'reading.pronoun' : 'numbers.compare'],
    )
  assert.equal((await c.start('calculation.tables')).status, 409)
  let row = (await c.start('numbers.compare')).data
  const { solution } = await import('../helpers/fixtures.js')
  for (let i = 0; i < 5; i++) {
    const correct = solution(s.db, row.itemId)
    if (i === 0 || i === 2) {
      const wrong = { choice: correct.choice === 's0' ? 's1' : 's0' }
      row.revision = (await c.answer(row, wrong)).data.revision
      row.revision = (await c.answer(row, wrong)).data.revision
    } else row.revision = (await c.answer(row, correct)).data.revision
    row = (await c.step(row, i === 4 ? 'complete' : 'next')).data
  }
  assert.equal(row.stars, 5)
  assert.equal(row.coinsGranted, 5)
  const closed = (await s.call('sessions/' + row.id)).data
  assert.equal(closed.stars, 5)
  assert.equal(closed.coinsGranted, 5)
  assert.equal((await map('fr')).filter((x) => x.unlocked).length, 1)
  const items = await map('math')
  assert.ok(
    items[0].completed &&
      items[0].unlocked &&
      items[1].unlocked &&
      !items[2].unlocked,
  )
  assert.equal((await c.start(items[1].skillId)).status, 201)
})

test('T01-c G02 • reporter F04 sans gain ni saut des autres missions', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const map = async () =>
    (
      await s.call(
        'exercises?profileId=' + c.id + '&domain=fr&noLocalVoice=true',
      )
    ).data.items
  const start = (skillId) =>
    s.call('sessions', 'POST', { skillId, size: 5, noLocalVoice: true })
  assert.equal((await start('spelling.sounds')).status, 409)
  s.db
    .prepare(
      `INSERT INTO sessions(id,profile_id,skill_id,state,size,started_at,ended_at)
    VALUES('prior',?,'reading.oral','completed',5,'2026-01-01','2026-01-01')`,
    )
    .run(c.id)
  assert.equal((await c.start('spelling.sounds')).status, 409)
  const items = await map()
  assert.ok(items[5].unlocked && !items[5].completed && items[6].unlocked)
  assert.equal((await start('spelling.nasal')).status, 409)
  await finish(s, { ...c, start }, 'spelling.sounds', 5)
  assert.equal(
    s.db
      .prepare(
        "SELECT count(*) FROM sessions WHERE skill_id='spelling.dictation'",
      )
      .pluck()
      .get(),
    0,
  )
  const wallet = (await s.call('rewards?profileId=' + c.id)).data
  assert.equal(wallet.coins, 5)
  assert.equal(wallet.stars, 5)
  assert.ok((await map())[7].unlocked)
  assert.equal((await c.start('spelling.dictation')).status, 201)
})

test('G03-a • trois variantes de comparaison font avancer cet objectif seul', async (t) => {
  const s = await server(t),
    c = await learner(s)
  const { solution } = await import('../helpers/fixtures.js')
  let row = (await c.start('numbers.compare')).data
  for (let i = 0; i < 3; i++) {
    const result = await c.answer(row, solution(s.db, row.itemId))
    assert.equal(result.data.result, 'independent')
    row.revision = result.data.revision
    row = (await c.step(row, 'next')).data
  }
  for (const [domain, skillId, expected] of [
    ['math', 'numbers.compare', 2],
    ['fr', 'spelling.dictation', 1],
  ]) {
    const map = await s.call(
      'exercises?profileId=' + c.id + '&domain=' + domain,
    )
    assert.equal(
      map.data.items.find((x) => x.skillId === skillId).level,
      expected,
    )
  }
})
