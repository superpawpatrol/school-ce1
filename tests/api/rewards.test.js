import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { learner, finish } from '../helpers/fixtures.js'
test('I2-13 G05 • acquisition sur deux séances, badge daté et non dupliqué', async (t) => {
  const s = await server(t),
    c = await learner(s)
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
