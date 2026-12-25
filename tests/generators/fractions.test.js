import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import {
  fraction,
  operate,
  compareParts,
  share,
} from '../../server/pedagogy/math/fractions.js'
function valid(n, d) {
  assert.ok([2, 3, 4, 5, 6, 8, 10].includes(d) && n >= 1 && n <= d)
  return { numerator: n, denominator: d }
}
check('fraction.share', ({ a, d }, { text }) => valid(a ?? parseInt(text), d))
check('fraction.compare', ({ a, b, d, e }) => {
  valid(a, d)
  valid(b, e)
  assert.ok(d === e || (a === 1 && b === 1))
  return sign(a / d, b / e)
})
check('fraction.operations', (_, { text }) => {
  const [a, d, b, e] = text.match(/\d+/g).map(Number)
  assert.equal(d, e)
  valid(a, d)
  valid(b, e)
  return valid(text.includes('+') ? a + b : a - b, d)
})
test('M06-a/b M07-a/b M08-a/b • parts de même aire et opérations autorisées', () => {
  for (const d of [2, 3, 4, 5, 6, 8, 10])
    assert.deepEqual(fraction(d, d), valid(d, d))
  assert.deepEqual(answer(share(draws(2, 2), 3, 1)), valid(3, 4))
  assert.deepEqual(answer(share(draws(2, 3), 3, 2)), valid(4, 4))
  assert.equal(answer(compareParts(2, 5, 4, 5)), '<')
  assert.equal(answer(compareParts(1, 3, 1, 6)), '>')
  assert.deepEqual(answer(operate(2, 8, '+', 3, 8)), valid(5, 8))
  assert.deepEqual(answer(operate(4, 5, '−', 3, 5)), valid(1, 5))
  for (const fn of [
    () => fraction(1, 2, [1, 2]),
    () => fraction(3, 2),
    () => fraction(1, 7),
    () => compareParts(2, 3, 3, 5),
    () => operate(4, 5, '+', 2, 5),
    () => operate(1, 3, '−', 1, 2),
    () => operate(1, 2, '−', 1, 2),
  ])
    assert.throws(fn)
})
