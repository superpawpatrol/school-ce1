import { task, pick, signs, relation } from './common.js'
export const denominators = [2, 3, 4, 5, 6, 8, 10]
export function fraction(n, d, parts = Array(d).fill(1)) {
  if (
    !denominators.includes(d) ||
    !Number.isInteger(n) ||
    n < 1 ||
    n > d ||
    parts.length !== d ||
    !parts.every((x) => x > 0 && x === parts[0])
  )
    throw Error('Partage invalide')
  return { numerator: n, denominator: d }
}
const repertoire = (l) => denominators.slice(0, [0, 3, 5, 7][l])
const level = (draw, l) => pick(draw, repertoire(l))
export function share(draw, l, p, legacy = false) {
  const d = level(draw, !legacy && l === 1 && p > 6 ? 2 : l),
    a = l === 1 && (!legacy || p % 3) ? 1 : 1 + draw(d),
    paint = p % 2 === 0
  return task(
    'fraction',
    paint ? 'Colorie la fraction indiquée.' : 'Écris la fraction coloriée.',
    paint ? 'paint' : 'share',
    paint ? a + '/' + d : '',
    { d, ...(paint ? {} : { a }) },
    fraction(a, d),
    'En bas, compte toutes les parts égales. En haut, compte les parts coloriées.',
    'Le numérateur est ' +
      a +
      ' et le dénominateur est ' +
      d +
      '. ' +
      (a === d
        ? 'La bande est entière.'
        : 'On colorie ' +
          a +
          (a === 1 && !legacy ? ' part sur ' : ' parts sur ') +
          d +
          '.'),
    [],
    paint ? a + ' sur ' + d : 'Observe les parts marquées de la bande.',
  )
}
export function compareParts(a, d, b, e) {
  fraction(a, d)
  fraction(b, e)
  if (d !== e && (a !== 1 || b !== 1)) throw Error('Comparaison hors programme')
  const sign = relation(a * e, b * d)
  return task(
    'choice',
    'Choisis le signe entre les fractions.',
    'fractionBars',
    a + '/' + d + ' ? ' + b + '/' + e,
    { a, d, b, e },
    sign,
    'Aligne les bandes à gauche. Compare les longueurs coloriées.',
    (d === e
      ? 'Les parts sont de même taille. Compare leur nombre.'
      : 'Plus on partage le même tout, plus chaque part est petite.') +
      ' ' +
      a +
      '/' +
      d +
      ' ' +
      sign +
      ' ' +
      b +
      '/' +
      e +
      '.',
    signs,
    'Compare ' + a + ' sur ' + d + ' et ' + b + ' sur ' + e,
  )
}
export function compareFractions(draw, l, p, legacy = false) {
  const d = level(draw, l)
  return (legacy || l > 1) && p % 2
    ? compareParts(1 + draw(d), d, 1 + draw(d), d)
    : compareParts(
        1,
        d,
        1,
        pick(
          draw,
          (legacy ? denominators : repertoire(Math.max(2, l))).filter(
            (x) => x !== d,
          ),
        ),
      )
}
export function operate(a, d, op, b, e) {
  fraction(a, d)
  fraction(b, e)
  if (d !== e || !['+', '−'].includes(op))
    throw Error('Opération hors programme')
  const result = fraction(op === '+' ? a + b : a - b, d)
  return task(
    'fraction',
    'Colorie le résultat sur la bande.',
    'paint',
    a + '/' + d + ' ' + op + ' ' + b + '/' + d,
    { d, a, b, op },
    result,
    'Garde le même partage. ' +
      (op === '+' ? 'Réunis les parts.' : 'Retire des parts.'),
    a +
      ' ' +
      op +
      ' ' +
      b +
      ' donne ' +
      result.numerator +
      ' parts sur ' +
      d +
      '.',
    [],
    a + ' sur ' + d + (op === '+' ? ' plus ' : ' moins ') + b + ' sur ' + d,
  )
}
export function operations(draw, l, p) {
  const d = level(draw, l),
    a = 1 + draw(d - 1),
    b = 1 + draw(d - a)
  return p % 2 ? operate(a, d, '+', b, d) : operate(a + b, d, '−', b, d)
}
