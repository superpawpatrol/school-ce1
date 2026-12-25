import assert from 'node:assert/strict'
import test from 'node:test'
import generators from '../../db/seed/math/generators.json' with { type: 'json' }
import { generate } from '../../server/pedagogy/math/registry.js'
import { snapshot } from '../../server/pedagogy/contracts.js'
import { grade } from '../../server/pedagogy/grading.js'
export { assert, test }
export const draws =
  (...values) =>
  () =>
    values.shift()
export const sign = (x, y) => ['<', '=', '>'][1 + Math.sign(x - y)]
export const answer = (q) =>
  q.type === 'choice'
    ? q.interaction.options.find((o) => o.id === q.evaluation.expected).label
    : q.evaluation.expected
// L’oracle ne reçoit que la présentation publique. Il reconstruit une réponse.
export function check(story, oracle) {
  const entries = generators.filter((r) => r.skillId === story)
  test('I3-23 • ' + story + ' • 3 × 1 000 graines', () => {
    assert.deepEqual(
      entries.map((e) => e.level),
      [1, 2, 3],
    )
    for (const { spec, level } of entries)
      for (let i = 0; i < 1000; i++) {
        const replay = () =>
          generate(spec, level, Math.imul(i, 19937), (i % 8) + 1)
        const q = replay()
        assert.deepEqual(q, replay())
        const frozen = snapshot(
          { spec_json: JSON.stringify(spec) },
          q,
          'id',
          'session',
        )
        const item = frozen.public
        assert.doesNotMatch(
          JSON.stringify(item),
          /"(expected|evaluation|alternatives|seed|hint|explanation|generator|solution)":/,
        )
        const result = oracle(item.stimulus.data ?? {}, item.stimulus, item)
        const {
          type,
          interaction: { options },
        } = item
        let payload = result
        if (type === 'choice')
          payload = { choice: options.find((o) => o.label === result)?.id }
        if (type === 'integer') {
          assert.ok(result >= 0 && result <= 1000)
          payload = { value: result }
        }
        if (type === 'text') payload = { text: result }
        if (type === 'order') payload = { order: result }
        if (type === 'money') payload = { cents: result }
        if (type === 'time') payload = { minutes: result }
        if (type === 'grid') payload = { moves: result }
        assert.ok(grade(frozen, payload), JSON.stringify({ item, payload }))
      }
  })
}
