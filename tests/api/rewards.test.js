import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { returning, finish } from '../helpers/fixtures.js'
test('I2-13 G05-a • acquisition sur deux séances, badge daté et non dupliqué', async (t) => {
  const s = await server(t),
    c = await returning(s)
  const balance = async () => (await s.call('rewards?profileId=' + c.id)).data
  await finish(s, c, 'calculation.tables', 8)
  assert.deepEqual((await balance()).badges, [])
  const second = await finish(s, c, 'calculation.tables', 8)
  assert.equal(second.badgeDetails.length, 1)
  const { badgeDetails } = await balance()
  assert.ok(Date.parse(badgeDetails[0].date))
  const failed = (await c.start()).data
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++)
      failed.revision = (await c.answer(failed, { value: 999 })).data.revision
    if (!i) Object.assign(failed, (await c.step(failed, 'next')).data)
  }
  await c.step(failed, 'abandon')
  await finish(s, c, 'calculation.tables', 8)
  await finish(s, c, 'calculation.tables', 8)
  assert.deepEqual((await balance()).badgeDetails, badgeDetails)
  assert.equal((await balance()).coins, 32)
  assert.equal((await balance()).stars, 34)
})
test('G06-a/b • achats simultanés, rejeu, équipement et solde insuffisant', async (t) => {
  const s = await server(t),
    c = await returning(s)
  const wallet = async () => (await s.call('rewards?profileId=' + c.id)).data
  const buy = (rewardId, key) =>
    s.call('rewards', 'POST', { rewardId }, { 'idempotency-key': key })
  const equip = (revision) =>
    s.call('profiles/' + c.id, 'PATCH', { avatar: 'chapeau-bleu', revision })
  assert.equal((await equip(1)).status, 403)
  await finish(s, c, 'calculation.tables', 7)
  const pair = await Promise.all([buy('hat', 'one'), buy('hat', 'two')])
  assert.deepEqual(pair.map((r) => r.status).sort(), [201, 409])
  assert.equal(
    (await buy('hat', pair[0].status === 201 ? 'one' : 'two')).status,
    201,
  )
  for (const rev of [1, 2])
    assert.equal((await equip(rev)).data.avatar, 'chapeau-bleu')
  const before = await wallet()
  assert.equal(before.coins, 2)
  assert.equal(before.shop.filter((x) => x.owned).length, 1)
  const denied = await buy('scarf', 'three')
  assert.equal(denied.status, 409)
  assert.match(denied.data.error.message, /3 pièces/)
  assert.equal((await buy('star', 'four')).status, 404)
  assert.deepEqual(await wallet(), before)
  await s.login()
  assert.equal((await buy('scarf', 'five')).status, 403)
})
test('I5-04 • deux accessoires différents en concurrence pour les mêmes pièces', async (t) => {
  const s = await server(t),
    c = await returning(s)
  await finish(s, c, 'calculation.tables', 7)
  const pair = await Promise.all(
    ['scarf', 'hat'].map((rewardId) => s.call('rewards', 'POST', { rewardId })),
  )
  assert.deepEqual(pair.map((r) => r.status).sort(), [201, 409])
  const wallet = (await s.call('rewards?profileId=' + c.id)).data
  assert.equal(wallet.coins, 2)
  assert.equal(wallet.shop.filter((r) => r.owned).length, 1)
})
