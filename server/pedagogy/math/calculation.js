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
