import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { returning } from '../helpers/fixtures.js'
test('I2-01 • la projection avant réponse ne livre ni graine ni correction', async (t) => {
  const s = await server(t),
    c = await returning(s)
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
test('I4-15 • aucune correction dans les 696 projections françaises', async (t) => {
  const s = await server(t)
  const { snapshot } = await import('../../server/pedagogy/contracts.js')
  const rows = s.db
    .prepare(
      "SELECT e.*,s.domain_id,s.story FROM exercises e JOIN skills s ON s.id=e.skill_id WHERE source='bank' AND published=1",
    )
    .all()
  assert.equal(rows.length, 696)
  for (const row of rows) {
    const spec = JSON.parse(row.spec_json)
    const item = snapshot(row, spec, 'i', 's').public
    assert.doesNotMatch(
      JSON.stringify(item),
      /"(evaluation|expected|alternatives|rubric|explanation|hint|correct|answer|solution|provenance)":/,
    )
    if (item.type === 'dictation') {
      assert.ok(item.stimulus.spoken.includes(spec.evaluation.expected))
      assert.equal(item.stimulus.text, undefined)
      assert.equal(item.interaction.options, undefined)
    }
  }
})
