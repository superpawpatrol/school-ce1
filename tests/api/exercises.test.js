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
