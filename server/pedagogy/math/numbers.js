import { task, pick } from './common.js'
export function numbers(draw, level, position) {
  const max = [0, 20, 100, 1000][level]
  const a = draw(max + 1),
    b = draw(5) === 0 ? a : draw(max + 1)
  if (position % 2 === 1) {
    const sign = a === b ? '=' : a < b ? '<' : '>'
    const options = [
      ['<', 'plus petit que'],
      ['=', 'égal à'],
      ['>', 'plus grand que'],
    ].map(([label, spoken], i) => ({ id: 's' + i, label, spoken }))
    return {
      type: 'choice',
      prompt: 'Choisis le signe qui convient.',
      stimulus: {
        kind: 'comparison',
        text: a + '   ?   ' + b,
        spoken: 'Compare ' + a + ' et ' + b + '.',
      },
      interaction: { options },
      evaluation: {
        method: 'choice',
        expected: options.find((o) => o.label === sign).id,
        hint: 'Le nombre qui a le plus de chiffres est le plus grand. Sinon, compare les chiffres de gauche à droite.',
        explanation:
          a +
          ' ' +
          sign +
          ' ' +
          b +
          '. ' +
          a +
          ' est ' +
          (a === b ? 'égal à' : a < b ? 'plus petit que' : 'plus grand que') +
          ' ' +
          b +
          '.',
      },
    }
  }
  const descending = position % 4 === 0
  const values = [a, b, position === 2 ? a : draw(max + 1)]
  if (values.every((v) => v === a)) values[2] = (a + 1) % (max + 1)
  const expected = values.slice().sort((x, y) => (descending ? y - x : x - y))
  if (values.every((v, i) => v === expected[i])) values.reverse()
  const options = values.map((v, i) => ({ id: 'n' + i, label: String(v) }))
  return {
    type: 'order',
    prompt: descending
      ? 'Range du plus grand au plus petit.'
      : 'Range du plus petit au plus grand.',
    stimulus: {
      kind: 'train',
      spoken: 'Les nombres sont ' + values.join(', '),
    },
    interaction: { options },
    evaluation: {
      method: 'order',
      expected,
      hint: descending
        ? 'Cherche le plus grand pour commencer.'
        : 'Cherche le plus petit pour commencer.',
      explanation:
        'On commence par ' +
        expected[0] +
        (descending ? ', le plus grand.' : ', le plus petit.') +
        ' Puis on place ' +
        expected[1] +
        ' et ' +
        expected[2] +
        '.',
    },
  }
}

export function collection(c, d, u) {
  const n = 100 * c + 10 * d + u
  if (![c, d, u].every((v) => Number.isInteger(v) && v >= 0) || n > 1000)
    throw Error('Collection hors limites')
  return task(
    'integer',
    'Combien y a-t-il en tout ?',
    'blocks',
    '',
    { c, d, u },
    n,
    'Échange 10 unités contre une dizaine, ou 10 dizaines contre une centaine.',
    Math.floor(n / 100) +
      ' centaines, ' +
      (Math.floor(n / 10) % 10) +
      ' dizaines et ' +
      (n % 10) +
      ' unités donnent ' +
      n +
      '.',
    [],
    c + ' centaines, ' + d + ' dizaines et ' + u + ' unités.',
  )
}
export function count(draw, l, p, legacy = false) {
  const n = draw([0, 201, legacy ? 601 : 1001, 1001][l]),
    exchange = l > 1 && n >= 100 && p % 2 === 1,
    units = l === 3 && n % 100 >= 10
  return collection(
    Math.floor(n / 100) - Number(exchange),
    (Math.floor(n / 10) % 10) + 10 * exchange - Number(units),
    (n % 10) + 10 * units,
  )
}
const small =
  'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(
    ' ',
  )
export function words(n) {
  if (n < 17) return small[n]
  if (n < 20) return 'dix-' + small[n - 10]
  if (n < 100) {
    const base = n >= 80 ? 80 : n >= 60 ? 60 : 10 * Math.floor(n / 10),
      r = n - base
    const name = [
      '',
      '',
      'vingt',
      'trente',
      'quarante',
      'cinquante',
      'soixante',
      '',
      'quatre-vingt',
    ][base / 10]
    return (
      name +
      (!r
        ? base === 80
          ? 's'
          : ''
        : (base !== 80 && r % 10 === 1 ? ' et ' : '-') + words(r))
    )
  }
  if (n === 1000) return 'mille'
  const c = Math.floor(n / 100)
  return (
    (c === 1 ? '' : small[c] + ' ') +
    'cent' +
    (n % 100 ? ' ' + words(n % 100) : c > 1 ? 's' : '')
  )
}
export function writing(draw, l, p) {
  const n = draw([0, 101, 501, 1001][l]),
    name = words(n),
    digits = p % 2 === 1
  const q = task(
    digits ? 'integer' : 'text',
    digits ? 'Écris ce nombre en chiffres.' : 'Écris ce nombre en lettres.',
    'writing',
    digits ? name : String(n),
    {},
    digits ? n : name,
    'Repère les centaines, puis les dizaines et les unités.',
    n +
      ' s’écrit « ' +
      name +
      ' ».' +
      (n >= 100 && n % 100 < 10 ? ' Le zéro des dizaines garde la place.' : ''),
  )
  if (!digits) q.evaluation.alternatives = [name.replaceAll(' ', '-')]
  return q
}
export function compare(draw, l, p) {
  const q = numbers(draw, l, p)
  if (p % 2 && draw(3) === 0) {
    const d = 1 + draw([0, 2, 10, 100][l]),
      b = draw(2) ? d * 10 : draw(10 * d)
    q.stimulus.text = d + ' dizaines ? ' + b
    q.stimulus.spoken = 'Compare ' + d + ' dizaines et ' + b
    q.evaluation.expected = b === 10 * d ? 's1' : 's2'
    q.evaluation.hint = 'Chaque dizaine vaut dix unités.'
    q.evaluation.explanation =
      d +
      ' dizaines font ' +
      10 * d +
      '. ' +
      10 * d +
      (b === 10 * d ? ' = ' : ' > ') +
      b +
      '.'
  }
  return q
}
export function line(draw, l, p) {
  const step = pick(
      draw,
      [
        [1, 2],
        [5, 10],
        [10, 20, 50],
      ][l - 1],
    ),
    start = draw(Math.floor([0, 50, 300, 1000][l] / step) - 4) * step,
    i = 1 + draw(4),
    n = start + i * step,
    place = p % 2 === 1
  return task(
    place ? 'choice' : 'integer',
    place
      ? 'Place ' + n + ' sur la droite.'
      : 'Quel nombre se cache au point marqué ?',
    'line',
    '',
    { start, step, index: place ? 0 : i },
    place ? 'ABCD'[i - 1] : n,
    'Compte les cinq intervalles entre les deux nombres.',
    'Chaque saut vaut ' +
      step +
      '. Après ' +
      i +
      ' sauts depuis ' +
      start +
      ', on arrive à ' +
      n +
      '.',
    place ? [...'ABCD'] : [],
    'De ' +
      start +
      ' à ' +
      (start + 5 * step) +
      ' en cinq intervalles.' +
      (place
        ? ' Points A, B, C et D dans cet ordre.'
        : ' Point après ' + i + ' sauts.'),
  )
}
export function ordinal(n) {
  if (n === 1) return 'premier'
  return (
    words(n)
      .replace(/vingts$/, 'vingt')
      .replace(/e$/, '')
      .replace(/q$/, 'qu')
      .replace(/f$/, 'v') + 'ième'
  )
}
export function rank(draw, l, p) {
  const size = [0, 10, 30, 100][l],
    n = 1 + draw(size),
    reverse = Boolean(draw(2)),
    before = p % 2 === 0
  if (p % 3 === 0) {
    const start = Math.min(size - 2, Math.max(1, n - draw(3)))
    const options = [start, start + 1, start + 2].map(ordinal)
    return task(
      'choice',
      'Qui a ' + (n - 1) + ' enfants devant lui ?',
      'ordinal',
      reverse ? 'Départ à droite ←' : 'Départ à gauche →',
      { size },
      ordinal(n),
      'Le premier n’a personne devant lui.',
      'Ajoute un au nombre de personnes devant toi. Le rang est ' +
        n +
        ' (' +
        ordinal(n) +
        ').',
      options,
    )
  }
  const short = n + (n === 1 ? 'er' : 'e')
  const q = task(
    before ? 'integer' : 'text',
    before
      ? 'Combien d’enfants sont devant le point marqué ?'
      : 'Écris le rang en lettres ou en abrégé.',
    'rank',
    reverse ? 'Départ à droite ←' : 'Départ à gauche →',
    { size, index: reverse ? size - n : n - 1, reverse },
    before ? n - 1 : ordinal(n),
    'Le premier n’a personne devant lui. Compte depuis le départ.',
    short +
      ' se lit ' +
      ordinal(n) +
      '. Il y a ' +
      (n - 1) +
      ' enfants devant lui.',
    [],
    (reverse ? 'Départ à droite. ' : 'Départ à gauche. ') +
      'Compte les points jusqu’au point marqué.',
  )
  if (!before)
    q.evaluation.alternatives = [short, ordinal(n).replaceAll(' ', '-')]
  return q
}
