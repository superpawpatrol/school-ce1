import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import {
  units,
  money,
  clock,
  euros,
} from '../../server/pedagogy/math/measures.js'
check('measures.units', (_, { text, kind }) => {
  if (kind === 'unit')
    return {
      'un crayon': 'cm',
      'une porte': 'm',
      'un trajet entre deux villes': 'km',
      'une gomme': 'g',
      'un vélo': 'kg',
    }[text]
  if (kind === 'convert') return 1000
  if (kind === 'mass')
    return parseInt(text) === 1000
      ? 'Même masse'
      : parseInt(text) < 1000
        ? '1 kg'
        : parseInt(text) + ' g'
  const [m, cm] = text.match(/\d+/g).map(Number)
  return m * 100 + cm
})
check('measures.money', (_, { text, kind }) => {
  const [a, b, c, d] = text.match(/\d+/g).map(Number)
  return kind === 'prices'
    ? sign(a * 100 + b, c * 100 + d)
    : c
      ? (c - a) * 100 + d - b
      : a * 100 + b
})
check('measures.clock', ({ angle }, { text, kind }, q) => {
  if (kind === 'clock')
    return angle * 2 + (q.prompt.includes('matin') ? 0 : 720)
  const [h, m, k, n] = text.match(/\d+/g).map(Number)
  if (kind === 'setTime') return h * 60 + m
  assert.ok(k < 24 && k >= h)
  return (k - h) * 60 + n - m
})
test('M17-a/b M18-a/b M19-a/b • mesures entières, caisse et heures', () => {
  assert.equal(answer(units(draws(0, 24), 1, 2)), 125)
  assert.equal(answer(units(() => 0, 1, 4)), 1000)
  assert.equal(answer(units(() => 18, 1, 3)), '1 kg')
  assert.equal(euros(205), '2,05 €')
  assert.equal(euros(250), '2,50 €')
  assert.equal(answer(money(() => 369, 1, 4)), 130)
  for (const h of [2, 14])
    for (let i = 0; i < 4; i++)
      assert.equal(answer(clock(draws(h - 1, i, 0), 3, 1)), 60 * h + 15 * i)
  assert.equal(answer(clock(draws(8, 3, 6), 3, 3)), 105)
})
