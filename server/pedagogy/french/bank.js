// Alterner les formats malgré un changement de palier en cours de séance.
export function selectReading(rows, seen, position, offset = 0) {
  const index = (position - 1 + offset) % rows.length
  rows = rows.slice(index).concat(rows.slice(0, index))
  const unused = rows.filter((row) => !seen.has(row.variant))
  if (rows[0].skill_id !== 'reading.pronoun')
    return (
      unused.find((r) => r.variant.endsWith('-' + (index + 1))) ??
      unused[0] ??
      rows[0]
    )
  const type = ['choice', 'multiChoice', 'text'][(position - 1) % 3]
  return (
    unused.find((row) => JSON.parse(row.spec_json).type === type) ??
    unused[0] ??
    rows[0]
  )
}
const persons = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
export function validateFrench({ spec, skillId }, skill) {
  const { type, stimulus, interaction, evaluation: e } = spec
  const reject = () => {
    throw Error('Banque française invalide : ' + skillId)
  }
  const content = [
    spec.prompt,
    stimulus.text,
    stimulus.spoken,
    e.hint,
    e.explanation,
    ...(interaction.options ?? []).map((o) => o.label),
  ].filter((v) => v !== undefined)
  if (
    skill.id !== skillId ||
    ![
      'choice',
      'multiChoice',
      'order',
      'dictation',
      'text',
      'observation',
    ].includes(type) ||
    content.some((v) => typeof v !== 'string' || !v.trim() || /<[^>]*>/.test(v))
  )
    reject()
  if (type !== 'dictation' && !stimulus.text) reject()
  if (
    (type === 'dictation') !== (skill.story === 'F04') ||
    (type === 'observation') !== (skill.story === 'F03')
  )
    reject()
  if (
    e.alternatives &&
    !e.alternatives.every((x) => typeof x === 'string' && x.trim())
  )
    reject()
  if (
    type === 'dictation' &&
    (stimulus.text ||
      !stimulus.spoken?.includes(e.expected) ||
      interaction.options ||
      stimulus.kind !== 'dictation')
  )
    reject()
  if (
    interaction.options &&
    new Set(interaction.options.map((o) => o.label.normalize('NFC'))).size !==
      interaction.options.length
  )
    reject()
  if (skill.story === 'F11' && skillId !== 'verbs.parts') {
    const [, family, time] = skillId.split('.')
    if (
      ![...persons, 'elle', 'elles'].includes(e.person) ||
      !e.infinitive ||
      e.tense !==
        {
          present: 'présent',
          imperfect: 'imparfait',
          future: 'futur simple',
          past: 'passé composé',
        }[time]
    )
      reject()
    if (
      family === 'er'
        ? e.infinitive.toLowerCase() === 'aller' || !e.infinitive.endsWith('er')
        : e.infinitive !== { etre: 'être', avoir: 'avoir' }[family]
    )
      reject()
    if (time === 'past' && !/^(ai|as|a|avons|avez|ont) \S+$/.test(e.expected))
      reject()
  }
}
export function checkCoverage(entries) {
  const forms = new Set(
    entries
      .filter((x) => x.spec.evaluation.person)
      .map((x) => x.skillId + ':' + x.spec.evaluation.person),
  )
  for (const family of ['etre', 'avoir', 'er'])
    for (const time of ['present', 'imperfect', 'future', 'past'])
      for (const person of persons) {
        const key = 'verbs.' + family + '.' + time + ':' + person
        if (!forms.has(key)) throw Error('Conjugaison manquante : ' + key)
      }
}
