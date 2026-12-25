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
