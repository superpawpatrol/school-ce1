import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import {
  equation,
  facts,
  shifts,
  compensate,
  columns,
  rows,
} from '../../server/pedagogy/math/calculation.js'
check('calculation.tables', ({ a, b, op, total }) => {
  const possibilities = []
  for (let i = 0; i <= 100; i++) {
    const [x, y, z] = [a, b, total].map((t) => (t === '□' ? i : t))
    if (x <= 10 && y <= 10 && (op === '+' ? x + y : x * y) === z)
      possibilities.push(i)
  }
  assert.equal(possibilities.length, 1)
  return possibilities[0]
})
check('calculation.facts', (_, { text }) => {
  const n = Number(text.match(/\d+/)[0])
  return text.includes('Double')
    ? n + n
    : text.includes('Moitié')
      ? n / 2
      : n * 25
})
function compute(_, { text }) {
  const [x, y] = text.match(/\d+/g).map(Number)
  if (text.includes('×')) assert.ok(x < 100 && y === 10)
  return text.includes('×') ? x * 10 : text.includes('+') ? x + y : x - y
}
check('calculation.shifts', compute)
check('calculation.compensate', compute)
check('calculation.columns', (d, s) => ({
  columns: s.text
    .match(/\d+/g)
    .map(Number)
    .map((n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]),
  result: compute(d, s),
}))
check('calculation.rows', (_, { text }) => {
  const [a, b] = text.match(/\d+/g).map(Number)
  return Array(a).fill(b).join(' + ')
})
test('M09-a/b M10-a/b • égalités uniques et répertoire complet', () => {
  for (const [a, b, op, hole, expected] of [
    [7, 5, '+', 2, 12],
    [7, 5, '+', 0, 7],
    [6, 4, '×', 2, 24],
    [6, 4, '×', 1, 4],
  ])
    assert.equal(answer(equation(a, b, op, hole, hole !== 2)), expected)
  assert.throws(() => equation(0, 4, '×', 1, true))
  ;[
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30, 35, 40, 45,
    50, 100, 150, 200, 250, 300, 500,
  ].forEach((n, i) => {
    assert.equal(answer(facts(draws(i, 0), 3, 1)), n * 2)
    assert.equal(answer(facts(draws(i, 0), 3, 2)), n)
  })
  for (let i = 1; i <= 4; i++)
    assert.equal(answer(facts(draws(0, i - 1), 3, 3)), i * 25)
})
test('M11-a/b M12-a M13-a/b M14-a • transformations, pose et rotation', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((i) =>
      answer(shifts(i === 5 ? draws(72) : draws(i <= 2 ? 4 : 2, 264), 3, i)),
    ),
    [314, 264, 564, 264, 720],
  )
  assert.deepEqual(
    [1, 2, 3, 4].map((i) => answer(compensate(() => 36, 3, i))),
    [55, 65, 75, 37],
  )
  assert.equal(answer(columns(draws(267, 46), 3, 1)).result, 315)
  assert.equal(answer(columns(draws(431, 157), 3, 2)).result, 274)
  const q = rows(draws(1, 2, 0), 2, 1)
  assert.equal(answer(q), '4 + 4 + 4')
  assert.match(q.evaluation.explanation, /3 × 4 = 4 × 3 = 12/)
})
