import { invalid, fields } from '../http/errors.js'
const normalize = (s) => s.trim().normalize('NFC').toLocaleLowerCase('fr-FR')
export function grade(snapshot, answer) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) invalid()
  const { type, interaction } = snapshot.public
  const expected = snapshot.evaluation.expected
  const key = {
    integer: 'value',
    text: 'text',
    order: 'order',
    choice: 'choice',
    multiChoice: 'choices',
  }[type]
  fields(answer, [key])
  const value = answer[key]
  if (type === 'integer') {
    if (!Number.isSafeInteger(value) || value < 0)
      invalid('Écris un nombre en chiffres.')
    return value === expected
  }
  if (type === 'text') {
    if (typeof value !== 'string' || !value.trim() || value.length > 100)
      invalid('Écris ta réponse avant de vérifier.')
    return normalize(value) === normalize(expected)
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
    if (value.length !== options.size) invalid('Place tous les nombres.')
    return value.every((id, i) => Number(options.get(id)) === expected[i])
  }
  if (value.length !== expected.length)
    invalid('Choisis ' + expected.length + ' réponses.')
  return expected.every((v) => value.includes(v))
}
