import { task, integer, pick } from './common.js'
export function calculation(draw, level, position) {
  const product = level > 1 && position % 2 === 0
  const a = 1 + draw(10),
    b = 1 + draw(level === 1 ? 5 : 10)
  const total = product ? a * b : a + b
  const missing = position % 3 !== 1
  const term = missing ? '□' : b
  const result = missing ? total : '□'
  const left = a + (product ? ' × ' : ' + ') + term
  const text = level === 3 ? result + ' = ' + left : left + ' = ' + result
  return {
    type: 'integer',
    prompt: 'Trouve le nombre caché.',
    stimulus: {
      kind: 'equation',
      text,
      spoken: text
        .replace('□', 'quel nombre')
        .replace('×', 'fois')
        .replace('+', 'plus')
        .replace('=', 'est égal à'),
    },
    interaction: {},
    evaluation: {
      method: 'integer',
      expected: missing ? b : total,
      hint:
        !product && !missing && a < 10 && total > 10
          ? 'Cherche combien il manque à ' +
            a +
            ' pour faire 10. Ajoute ensuite ce qui reste.'
          : product
            ? 'Compte de ' + a + ' en ' + a + '.'
            : missing
              ? 'Pars de ' +
                a +
                ' et compte les pas pour arriver à ' +
                total +
                '.'
              : 'Pars de ' + a + ' et avance de ' + b + ' pas.',
      explanation:
        (product
          ? 'Prends ' + b + ' fois ' + a + '. '
          : 'Pars de ' + a + ' et avance de ' + b + ' pas. ') +
        a +
        (product ? ' × ' : ' + ') +
        b +
        ' = ' +
        total +
        '.',
    },
  }
}

export function equation(a, b, op, hole, reverse) {
  if (op === '×' && ((hole === 0 && !b) || (hole === 1 && !a)))
    throw Error('Trou ambigu')
  const total = op === '+' ? a + b : a * b,
    values = [a, b, total],
    expected = values[hole]
  values[hole] = '□'
  const sides = [values[0] + ' ' + op + ' ' + values[1], values[2]]
  return integer(
    (reverse ? sides.reverse() : sides).join(' = '),
    expected,
    op === '+'
      ? 'Pars du nombre connu et compte les pas.'
      : 'Cherche dans la table du nombre connu.',
    a + ' ' + op + ' ' + b + ' = ' + total + '.',
    { a: values[0], b: values[1], op, total: values[2] },
  )
}
export function tables(draw, l, p) {
  const op = p % 2 ? '+' : '×',
    hole = [2, 2, 0, 1, 2, 0, 1, 2][(p - 1) % 8]
  let a = draw(11),
    b = draw([0, 6, 9, 11][l])
  if (op === '×' && hole === 0 && !b) b = 1
  if (op === '×' && hole === 1 && !a) a = 1
  return equation(a, b, op, hole, p % 4 >= 3 || p % 4 === 0)
}
export const doubles = [
  ...Array.from({ length: 15 }, (_, i) => i + 1),
  20,
  25,
  30,
  35,
  40,
  45,
  50,
  100,
  150,
  200,
  250,
  300,
  500,
]
export function facts(draw, l, p) {
  const n = pick(draw, doubles.slice(0, [0, 15, 22, 28][l])),
    groups = 1 + draw(4)
  if (p % 3 === 0)
    return integer(
      groups + ' × 25 = □',
      25 * groups,
      'Compte de 25 en 25.',
      Array(groups).fill(25).join(' + ') +
        ' = ' +
        groups +
        ' × 25 = ' +
        25 * groups +
        '.',
      { groups },
    )
  return integer(
    p % 3 === 1 ? 'Double de ' + n : 'Moitié de ' + 2 * n,
    p % 3 === 1 ? 2 * n : n,
    'Cherche deux parts égales.',
    n + ' + ' + n + ' = ' + 2 * n + '.',
    { a: p % 3 === 1 ? n : 2 * n, op: p % 3 === 1 ? 'double' : 'half' },
  )
}
function compute(a, op, b, hint) {
  const n = op === '+' ? a + b : op === '−' ? a - b : a * b
  return integer(
    a + ' ' + op + ' ' + b + ' = □',
    n,
    hint,
    hint +
      ' On obtient ' +
      n +
      ', soit ' +
      Math.floor(n / 100) +
      ' centaines, ' +
      (Math.floor(n / 10) % 10) +
      ' dizaines et ' +
      (n % 10) +
      ' unités.',
    { a, b, op },
  )
}
export function shifts(draw, l, p) {
  if (p % 5 === 0) {
    const a = draw([0, 20, 50, 100][l])
    return compute(a, '×', 10, a + ' fois dix, c’est ' + a + ' dizaines.')
  }
  const unit = (p - 1) % 5 < 2 ? 10 : 100,
    b = unit * (1 + draw(3 * l)),
    minus = [2, 4].includes(p % 5),
    a = draw(Math.min(l * 350, 1000) - b + 1) + (minus ? b : 0)
  return compute(
    a,
    minus ? '−' : '+',
    b,
    (minus ? 'Retire ' : 'Ajoute ') +
      b / unit +
      (unit === 10
        ? ' dizaines. Dix dizaines font une centaine.'
        : ' centaines.'),
  )
}
export function compensate(draw, l, p) {
  const b = [9, 19, 29, -9][(p - 1) % 4],
    a = 10 + draw(Math.min(1000, 100 * l * l + 100) - 10 - Math.abs(b) + 1)
  return compute(
    a,
    b > 0 ? '+' : '−',
    Math.abs(b),
    'Essaie ' + a + (b > 0 ? ' + ' + (b + 1) + ' − 1' : ' − 10 + 1') + '.',
  )
}
export function columns(draw, l, p) {
  const max = [0, 99, 499, 999][l],
    a = 1 + draw(max - 1),
    minus = p % 2 === 0,
    b = 1 + draw(minus ? a : max - a),
    op = minus ? '−' : '+',
    result = minus ? a - b : a + b
  return task(
    'columns',
    'Pose le calcul et écris le résultat.',
    'columns',
    a + ' ' + op + ' ' + b,
    { a, b, op },
    {
      columns: [a, b].map((x) => [...String(x).padStart(3, '0')].map(Number)),
      result,
    },
    'Aligne les unités à droite. Utilise la ligne des échanges avec ta méthode.',
    a +
      ' ' +
      op +
      ' ' +
      b +
      ' = ' +
      result +
      '. ' +
      (minus
        ? 'Vérifie avec ' + result + ' + ' + b + ' = ' + a + '.'
        : 'Dix unités donnent une dizaine.'),
  )
}
export function rows(draw, l, p) {
  const a = 2 + draw(2 * l + 1),
    b = 2 + draw(2 * l + 1),
    sum = (r, c) => Array(r).fill(c).join(' + '),
    label = sum(a, b)
  const options = [label, a === b ? sum(a - 1, b) : sum(b, a), sum(a, b + 1)]
  options.unshift(...options.splice(draw(3)))
  return task(
    'choice',
    'Quelle addition décrit les rangées de départ ?',
    'rows',
    a + ' rangées de ' + b + ' jetons',
    { a, b },
    label,
    'Prends un nombre par rangée.',
    label + ' = ' + a + ' × ' + b + ' = ' + b + ' × ' + a + ' = ' + a * b + '.',
    options,
  )
}
