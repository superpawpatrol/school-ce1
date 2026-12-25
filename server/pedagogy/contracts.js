import { validateFrench } from './french/bank.js'
import { fraction } from './math/fractions.js'
const publicKeys = new Set(
  'a b c d e u op total groups start step index size reverse unit bars count paid angle end scale target direction values'.split(
    ' ',
  ),
)
function display(data) {
  if (!data) return
  const scalar = (x) =>
    typeof x === 'string' || typeof x === 'boolean' || Number.isFinite(x)
  return Object.fromEntries(
    Object.entries(data).filter(
      ([k, v]) =>
        publicKeys.has(k) &&
        (scalar(v) || (Array.isArray(v) && v.every(scalar))),
    ),
  )
}
import { generate } from './math/registry.js'
const text = (v) => typeof v === 'string' && v.trim().length > 0
export function validateItem(item) {
  const { type, prompt, stimulus, interaction, evaluation: e } = item
  const reject = () => {
    throw Error('Exercice incomplet ou ambigu')
  }
  if (
    !text(prompt) ||
    !text(stimulus?.kind) ||
    !interaction ||
    !text(e?.hint) ||
    !text(e?.explanation) ||
    e.method !== type
  )
    reject()
  const options = interaction.options ?? []
  const ids = options.map((o) => o.id)
  if (
    ids.some((id) => !text(id)) ||
    new Set(ids).size !== ids.length ||
    options.some((o) => !text(o.label))
  )
    reject()
  if (stimulus.kind === 'passage' && !text(stimulus.text)) reject()
  switch (type) {
    case 'choice':
      if (ids.length < 2 || !ids.includes(e.expected)) reject()
      break
    case 'multiChoice':
      if (
        !Array.isArray(e.expected) ||
        !e.expected.length ||
        e.expected.some((id) => !ids.includes(id)) ||
        new Set(e.expected).size !== e.expected.length
      )
        reject()
      break
    case 'observation':
      if (
        !text(stimulus.text) ||
        JSON.stringify(e.rubric) !==
          JSON.stringify(['accuracy', 'punctuation', 'expression']) ||
        e.expected !== undefined
      )
        reject()
      break
    case 'order':
      if (stimulus.kind === 'sequence') {
        if (
          ids.length < 2 ||
          !Array.isArray(e.expected) ||
          ids.slice().sort().join() !== e.expected.slice().sort().join()
        )
          reject()
        break
      }
      if (
        ids.length < 2 ||
        !Array.isArray(e.expected) ||
        e.expected.length !== ids.length ||
        options.some((o) => !Number.isInteger(Number(o.label))) ||
        options
          .map((o) => Number(o.label))
          .sort()
          .join() !== e.expected.slice().sort().join()
      )
        reject()
      break
    case 'fraction':
      fraction(e.expected.numerator, e.expected.denominator)
      break
    case 'steps':
      if (
        !text(e.expected.unit) ||
        e.expected.steps.length !== stimulus.data.count ||
        !e.expected.steps.every(Number.isSafeInteger)
      )
        reject()
      break
    case 'columns':
      if (
        !Number.isSafeInteger(e.expected.result) ||
        e.expected.columns.length !== 2
      )
        reject()
      break
    case 'grid':
    case 'time':
    case 'money':
    case 'integer':
      if (!Number.isSafeInteger(e.expected)) reject()
      break
    case 'dictation':
    case 'text':
      if (!text(e.expected)) reject()
      break
    default:
      reject()
  }
}
export function validateExercise(entry, skill) {
  const { spec, level, source, version } = entry
  if (
    !skill ||
    !text(entry.id) ||
    !text(entry.variant) ||
    !Number.isInteger(version) ||
    version < 1 ||
    ![1, 2, 3].includes(level) ||
    spec?.schemaVersion !== 1 ||
    spec.provenance?.page !== skill.source_page ||
    spec.provenance?.scope !== (skill.id === 'spelling.nasal' ? 'CP' : 'CE1')
  )
    throw Error('Métadonnées invalides')
  if (skill.domain_id === 'math') {
    if (
      source !== 'generator' ||
      spec.generator !== skill.id ||
      spec.provenance.annex !== 4
    )
      throw Error('Source mathématique invalide')
    for (const pos of [1, 2]) validateItem(generate(spec, level, 1, pos))
  } else {
    if (source !== 'bank' || spec.provenance.annex !== 3)
      throw Error('Source de lecture invalide')
    validateItem(spec)
    validateFrench(entry, skill)
  }
}
// Liste blanche à chaque niveau, y compris les options.
export function snapshot(row, item, id, sessionId) {
  validateItem(item)
  const { kind, text, spoken } = item.stimulus
  const options = item.interaction.options?.map(({ id, label, spoken }) => ({
    id,
    label,
    spoken,
  }))
  return {
    public: {
      schemaVersion: 1,
      itemId: id,
      sessionId,
      exerciseId: row.id,
      version: row.version,
      domain: row.domain_id,
      skillId: row.skill_id,
      story: row.story,
      level: row.level,
      type: item.type,
      prompt: item.prompt,
      stimulus: { kind, text, spoken, data: display(item.stimulus.data) },
      interaction: { options },
    },
    evaluation: item.evaluation,
    provenance: JSON.parse(row.spec_json).provenance,
  }
}
