import test from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../../server/pedagogy/grading.js'
const item = (type, expected) => ({
  public: {
    type,
    interaction: {
      options: ['2', '1', '2'].map((label, id) => ({ label, id: String(id) })),
    },
  },
  evaluation: { expected },
})
test('I2-06 • deux occurrences interchangeables, identifiant répété refusé', () => {
  const q = item('order', [1, 2, 2])
  assert.ok(grade(q, { order: ['1', '2', '0'] }))
  assert.equal(grade(q, { order: ['0', '1', '2'] }), false)
  assert.throws(() => grade(q, { order: ['1', '0', '0'] }))
})
test('I2-05 • deux choix sans ordre imposé', () => {
  const q = item('multiChoice', ['0', '1'])
  assert.ok(grade(q, { choices: ['1', '0'] }))
  assert.throws(() => grade(q, { choices: ['0'] }))
  assert.equal(grade(q, { choices: ['1', '2'] }), false)
})
test('I2-07 • accents, NFC et différences entre saisie invalide et erreur', () => {
  const q = item('text', 'Éva')
  assert.equal(grade(q, { text: ' E\u0301va ' }), true)
  assert.equal(grade(q, { text: 'Eva' }), false)
  assert.throws(() => grade(q, { text: ' ' }))
  assert.throws(() => grade(item('integer', 2), { value: 2, correct: true }))
})
test('M13-a/b M15-b • distinguer placement, calcul et unité', () => {
  const q = item('columns', {
    columns: [
      [2, 6, 8],
      [0, 4, 7],
    ],
    result: 315,
  })
  assert.ok(grade(q, q.evaluation.expected))
  assert.equal(
    grade(q, {
      columns: [
        [2, 6, 8],
        [4, 7, 0],
      ],
      result: 315,
    }),
    false,
  )
  assert.throws(() => grade(q, { result: 315 }))
  const story = item('steps', { steps: [20, 15], unit: 'cartes' })
  assert.equal(grade(story, { steps: [19, 15], unit: 'cartes' }), false)
  assert.equal(grade(story, { steps: [20, 15], unit: 'perles' }), false)
})
test('M18-b • toute composition de la même valeur et centimes entiers', () => {
  const q = item('money', 130)
  for (const cents of [100 + 20 + 10, 50 + 50 + 10 + 10 + 10, 130])
    assert.ok(grade(q, { cents }))
  assert.throws(() => grade(q, { cents: 1.3 }))
  assert.throws(() => grade(q, { cents: 130, coins: 100 }))
})
test('F10-b • accord du groupe nominal distinct du verbe', async () => {
  const { diagnose } = await import('../../server/pedagogy/grading.js')
  const q = item('text', 'Les chattes jouent')
  q.public.stimulus = { kind: 'agreement' }
  assert.deepEqual(diagnose(q, { text: 'Les chattes joue' }), {
    nominal: true,
    verb: false,
  })
  assert.ok(grade(q, { text: 'Les chattes jouent.' }))
  assert.equal(grade(q, { text: 'Les chatte jouent.' }), false)
})
