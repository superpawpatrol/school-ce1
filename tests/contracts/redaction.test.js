import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { learner } from '../helpers/fixtures.js'
test('I2-01 • la projection avant réponse ne livre ni graine ni correction', async (t) => {
  const s = await server(t),
    c = await learner(s)
  for (const skill of [
    'reading.pronoun',
    'numbers.compare',
    'calculation.tables',
  ]) {
    const row = (await c.start(skill)).data
    const res = await s.call('exercises/' + row.itemId)
    assert.equal(res.status, 200)
    assert.doesNotMatch(
      JSON.stringify(res.data),
      /"(expected|evaluation|explanation|hint|seed|solution|answer|generator|correct)":/,
    )
    await c.step(row, 'abandon')
  }
})
