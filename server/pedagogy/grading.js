import { normalize, agreement, accentOnly } from './french/normalization.js'
import { denominators } from './math/fractions.js'
import { words } from './math/numbers.js'
const natural = (v) => Number.isSafeInteger(v) && v >= 0
const names = new Set(
  Array.from({ length: 1001 }, (_, i) => words(i).replaceAll(' ', '-')),
)
export function diagnose(snapshot, answer) {
  const e = snapshot.evaluation.expected
  if (snapshot.public.stimulus?.kind === 'agreement') {
    fields(answer, ['text'])
    if (
      typeof answer.text !== 'string' ||
      !answer.text.trim() ||
      answer.text.length > 100
    )
      invalid('Écris ta phrase.')
    return agreement(answer.text, e)
  }
  switch (snapshot.public.type) {
    case 'columns':
      fields(answer, ['columns', 'result'])
      if (
        !natural(answer.result) ||
        !Array.isArray(answer.columns) ||
        answer.columns.length !== 2 ||
        answer.columns.some(
          (r) =>
            !Array.isArray(r) ||
            r.length !== 3 ||
            r.some((v) => !natural(v) || v > 9),
        )
      )
        invalid()
      return {
        alignment: JSON.stringify(answer.columns) === JSON.stringify(e.columns),
        result: answer.result === e.result,
      }
    case 'steps':
      fields(answer, ['steps', 'unit'])
      if (
        !Array.isArray(answer.steps) ||
        answer.steps.length !== e.steps.length ||
        !answer.steps.every(natural) ||
        typeof answer.unit !== 'string' ||
        answer.unit.length > 30
      )
        invalid()
      return {
        intermediate:
          answer.steps.length === 1 || answer.steps[0] === e.steps[0],
        result: answer.steps.at(-1) === e.steps.at(-1),
        unit: answer.unit === e.unit,
      }
  }
}
export function advice(snapshot, answer, criteria) {
  if (criteria?.nominal === false)
    return 'Vérifie le déterminant et le nom au pluriel.'
  if (criteria?.verb === false)
    return 'Le groupe du nom est juste ! Regarde la fin du verbe au pluriel.'
  if (
    snapshot.public.type === 'dictation' &&
    accentOnly(answer.text, snapshot.evaluation.expected)
  )
    return 'Tu as trouvé les lettres. Vérifie les accents.'
  if (
    snapshot.public.stimulus?.kind === 'verb' &&
    snapshot.evaluation.tense === 'passé composé' &&
    !answer.text.trim().includes(' ')
  )
    return 'Ajoute l’auxiliaire avant le participe passé.'
  if (criteria?.alignment === false)
    return 'Vérifie la pose. Place les unités sous les unités, à droite.'
  if (criteria?.intermediate === false)
    return 'Reprends la première étape avec le schéma.'
  if (criteria?.unit === false)
    return 'Que cherches-tu à compter ? Vérifie ton unité.'
  if (snapshot.public.stimulus?.kind === 'writing' && answer.text)
    return names.has(normalize(answer.text).replaceAll(' ', '-'))
      ? 'Regarde la quantité indiquée par chaque chiffre.'
      : 'Vérifie les mots, les pluriels et les traits d’union.'
}
function route({ start, direction, size }, moves) {
  if (!Array.isArray(moves) || !moves.length || moves.length > 256) invalid()
  let x = start % size,
    y = Math.floor(start / size)
  for (const move of moves) {
    if (move === 'forward') {
      x += [0, 1, 0, -1][direction]
      y += [-1, 0, 1, 0][direction]
      if (x < 0 || y < 0 || x >= size || y >= size)
        invalid('Reste sur la grille.')
    } else if (move === 'right' || move === 'left')
      direction = (direction + (move === 'right' ? 1 : 3)) % 4
    else invalid()
  }
  return y * size + x
}
import { invalid, fields } from '../http/errors.js'
export function grade(snapshot, answer) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) invalid()
  const { type, interaction } = snapshot.public
  const expected = snapshot.evaluation.expected
  const criteria = diagnose(snapshot, answer)
  if (criteria) return Object.values(criteria).every(Boolean)
  if (type === 'fraction') {
    fields(answer, ['numerator', 'denominator'])
    if (
      !natural(answer.numerator) ||
      !denominators.includes(answer.denominator) ||
      answer.numerator < 1 ||
      answer.numerator > answer.denominator
    )
      invalid('Vérifie le nombre de parts.')
    return (
      answer.numerator === expected.numerator &&
      answer.denominator === expected.denominator
    )
  }
  if (type === 'grid') {
    fields(answer, ['moves'])
    return route(snapshot.public.stimulus.data, answer.moves) === expected
  }
  const key = {
    money: 'cents',
    time: 'minutes',
    integer: 'value',
    text: 'text',
    dictation: 'text',
    order: 'order',
    choice: 'choice',
    multiChoice: 'choices',
  }[type]
  fields(answer, [key])
  const value = answer[key]
  if (['integer', 'money', 'time'].includes(type)) {
    if (!Number.isSafeInteger(value) || value < 0)
      invalid('Écris un nombre en chiffres.')
    return value === expected
  }
  if (type === 'text' || type === 'dictation') {
    if (typeof value !== 'string' || !value.trim() || value.length > 100)
      invalid('Écris ta réponse avant de vérifier.')
    return [expected, ...(snapshot.evaluation.alternatives ?? [])].some(
      (x) => normalize(value) === normalize(x),
    )
  }
  const options = new Map(interaction.options.map((o) => [o.id, o.label]))
  if (type === 'choice') {
    if (!options.has(value)) invalid('Choisis une réponse.')
    return value === expected
  }
  if (
    !Array.isArray(value) ||
    !value.length ||
    value.some((id) => !options.has(id)) ||
    new Set(value).size !== value.length
  )
    invalid()
  if (type === 'order') {
    if (snapshot.public.stimulus?.kind === 'sequence') {
      if (value.length !== options.size) invalid('Place tous les mots.')
      return value.every((id, i) => id === expected[i])
    }
    if (value.length !== options.size) invalid('Place tous les nombres.')
    return value.every((id, i) => Number(options.get(id)) === expected[i])
  }
  if (value.length !== expected.length)
    invalid('Choisis ' + expected.length + ' réponses.')
  return expected.every((v) => value.includes(v))
}
