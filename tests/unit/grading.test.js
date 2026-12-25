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
