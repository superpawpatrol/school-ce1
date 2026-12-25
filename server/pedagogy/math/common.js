export const pick = (draw, list) => list[draw(list.length)]
export const signs = ['<', '=', '>']
export const relation = (a, b) => (a === b ? '=' : a < b ? '<' : '>')
export function task(
  type,
  prompt,
  kind,
  text,
  data,
  expected,
  hint,
  explanation,
  labels = [],
  spoken = text,
) {
  const options = labels.map((label, i) => ({ label, id: 'o' + i }))
  if (labels === signs)
    options.forEach((o, i) => {
      o.id = ['lt', 'eq', 'gt'][i]
      o.spoken = ['plus petit que', 'égal à', 'plus grand que'][i]
    })
  if (type === 'choice') expected = options.find((o) => o.label === expected).id
  return {
    type,
    prompt,
    stimulus: { kind, text, data, spoken },
    interaction: labels.length ? { options } : {},
    evaluation: { method: type, expected, hint, explanation },
  }
}
export const integer = (text, expected, hint, explanation, data = {}) =>
  task(
    'integer',
    'Trouve le nombre caché.',
    'equation',
    text,
    data,
    expected,
    hint,
    explanation,
    [],
    text
      .replace('□', 'quel nombre')
      .replace('×', 'fois')
      .replace('+', 'plus')
      .replace('−', 'moins')
      .replace('=', 'est égal à'),
  )
