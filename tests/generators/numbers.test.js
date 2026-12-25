import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import {
  collection,
  writing,
  words,
  compare,
  line,
  rank,
  ordinal,
} from '../../server/pedagogy/math/numbers.js'
import { grade } from '../../server/pedagogy/grading.js'
check('numbers.count', ({ c, d, u }) => c * 100 + d * 10 + u)
// Dictionnaire de référence construit par tranches de vingt.
const units =
  'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(
    ' ',
  )
function name(n) {
  if (n === 1000) return 'mille'
  if (n >= 100) {
    const c = Math.trunc(n / 100)
    return (
      (c > 1 ? units[c] + ' ' : '') +
      'cent' +
      (n % 100 ? ' ' + name(n % 100) : c > 1 ? 's' : '')
    )
  }
  if (n < 20) return units[n]
  if (n >= 80)
    return n === 80 ? 'quatre-vingts' : 'quatre-vingt-' + units[n - 80]
  const t = Math.min(6, Math.trunc(n / 10)),
    r = n - t * 10
  return (
    ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'][t] +
    (!r ? '' : r === 1 || r === 11 ? ' et ' + units[r] : '-' + units[r])
  )
}
const dict = Array.from({ length: 1001 }, (_, i) => name(i))
check('numbers.writing', (_, { text }, q) =>
  q.type === 'text' ? name(+text) : dict.indexOf(text),
)
check('numbers.compare', (_, { text }, q) => {
  if (q.type === 'order')
    return q.interaction.options
      .slice()
      .sort(
        (x, y) =>
          (x.label - y.label) *
          (q.prompt.startsWith('Range du plus grand') ? -1 : 1),
      )
      .map((o) => o.id)
  const [a, b] = text.match(/\d+/g).map(Number)
  return sign(text.includes('dizaines') ? a * 10 : a, b)
})
check('numbers.line', ({ start, step, index }, _, q) => {
  assert.ok(start >= 0 && start + 5 * step <= 1000 && step > 0)
  return index
    ? start + index * step
    : 'ABCD'[(Number(q.prompt.match(/\d+/)[0]) - start) / step - 1]
})
check('numbers.rank', ({ index, reverse, size }, _, q) => {
  if (q.type === 'choice') {
    const n = Number(q.prompt.match(/\d+/)[0]) + 1
    if (n === 1) return 'premier'
    return (
      name(n)
        .replace(/vingts$/, 'vingt')
        .replace(/e$/, '')
        .replace(/q$/, 'qu')
        .replace(/f$/, 'v') + 'ième'
    )
  }
  const n = reverse ? size - index : index + 1
  assert.ok(n >= 1 && n <= 100)
  return q.type === 'integer' ? n - 1 : n + (n === 1 ? 'er' : 'e')
})
test('M01-a/b M02-a/b • échanges, bornes et graphies', () => {
  assert.equal(answer(collection(2, 13, 4)), 334)
  assert.equal(answer(collection(10, 0, 0)), 1000)
  assert.throws(() => collection(10, 0, 1))
  dict.forEach((v, n) => assert.equal(words(n), v))
  for (const n of [280, 406]) {
    assert.equal(answer(writing(() => n, 3, 1)), n)
    const q = writing(() => n, 3, 2)
    for (const text of [name(n), name(n).replaceAll(' ', '-')])
      assert.ok(grade({ public: q, evaluation: q.evaluation }, { text }))
  }
})
test('M03-a/b M04-a M05-a • repères et orientations', () => {
  for (const [a, b] of [
    [405, 450],
    [60, 60],
    [501, 499],
  ])
    assert.equal(answer(compare(draws(a, 1, b, 1), 3, 1)), sign(a, b))
  assert.deepEqual(
    answer(compare(draws(310, 1, 301, 130), 3, 6)),
    [130, 301, 310],
  )
  assert.equal(answer(compare(draws(1, 1, 2, 0, 5, 1), 3, 1)), '=')
  for (const p of [4, 8])
    assert.deepEqual(
      answer(compare(draws(310, 1, 301, 130), 3, p)),
      [310, 301, 130],
    )
  assert.equal(answer(line(draws(0, 20, 2), 3, 2)), 230)
  assert.equal(answer(line(draws(0, 20, 2), 3, 1)), 'C')
  for (const v of [0, 1])
    for (const i of [0, 99]) {
      assert.equal(answer(rank(draws(i, v), 3, 1)), i ? 'centième' : 'premier')
      assert.equal(answer(rank(draws(i, v), 3, 2)), i)
    }
  assert.equal(answer(rank(draws(99, 1, 1), 3, 3)), 'centième')
  assert.equal(ordinal(3), 'troisième')
  assert.equal(ordinal(83), 'quatre-vingt-troisième')
  assert.equal(ordinal(5), 'cinquième')
})

test('M01-a/b • centaines en découverte puis 1 000 et échanges', async () => {
  const { count } = await import('../../server/pedagogy/math/numbers.js')
  const last = (n) => n - 1
  assert.equal(answer(count(last, 1, 1)), 200)
  assert.equal(answer(count(last, 2, 1)), 1000)
  assert.equal(count(last, 2, 1).stimulus.data.d, 10)
  assert.equal(count(() => 999, 3, 1).stimulus.data.u, 19)
})
