import { randomUUID, randomBytes, createHash } from 'node:crypto'
import { generate } from '../pedagogy/math/registry.js'
import { selectReading } from '../pedagogy/french/bank.js'
import { snapshot } from '../pedagogy/contracts.js'
import { available } from '../storage/repositories/catalog.js'
import { current } from './progress.js'
import { fail } from '../http/errors.js'
export function catalog(db, profile, domain, noLocalVoice = false) {
  const history = db
    .prepare(
      `SELECT k.id,k.position, max(s.state='completed') AS done,max(s.ended_at IS NULL) AS playing
 FROM sessions s JOIN skills k ON k.id=s.skill_id WHERE s.profile_id=? AND k.domain_id=? GROUP BY k.id`,
    )
    .all(profile, domain)
  const reached = Math.max(
    0,
    ...history.filter((x) => x.done).map((x) => x.position),
  )
  const items = db
    .prepare('SELECT * FROM skills WHERE domain_id=? ORDER BY position')
    .all(domain)
    .map((skill) => {
      const level = current(db, profile, skill.id)?.level ?? 1
      const prior = history.find((x) => x.id === skill.id)
      return {
        skillId: skill.id,
        story: skill.story,
        label: skill.label,
        level,
        unlocked: Boolean(prior) || skill.position <= reached + 1,
        completed: Boolean(prior?.done),
        inProgress: Boolean(prior?.playing),
        available: available(db, skill.id, level).length > 0,
        fluencyCapable: Boolean(skill.fluency_capable),
      }
    })
  // Une indisponibilité technique ne vaut jamais réussite ni preuve de maîtrise.
  if (noLocalVoice && domain === 'fr') {
    const index = items.findIndex((x) => x.story === 'F04' && x.unlocked)
    if (index >= 0) {
      const next = items.slice(index + 1).find((x) => x.available)
      if (next) next.unlocked = true
    }
  }
  return items
}
export function createItem(db, s, position) {
  const level = current(db, s.profile_id, s.skill_id)?.level ?? 1
  const rows = available(db, s.skill_id, level)
  if (!rows.length)
    fail(409, 'EMPTY', 'Il manque une activité. Choisis un autre défi.')
  const seen = new Set(
    db
      .prepare('SELECT variant_key FROM session_items WHERE session_id=?')
      .pluck()
      .all(s.id),
  )
  let row = rows[0]
  if (row.source === 'bank') {
    // Un enfant qui choisit toujours cinq questions doit aussi rencontrer les variantes 6 à 8.
    const offset = db
      .prepare(
        'SELECT count(*) FROM session_items i JOIN sessions s ON s.id=i.session_id WHERE s.profile_id=? AND i.skill_id=? AND s.id<>? AND s.ended_at IS NOT NULL',
      )
      .pluck()
      .get(s.profile_id, s.skill_id, s.id)
    row = selectReading(rows, seen, position, offset)
  }
  const spec = JSON.parse(row.spec_json)
  let item = spec,
    variant = row.variant,
    seed = null
  if (row.source === 'generator') {
    for (let i = 0; i < 32; i++) {
      seed = String(randomBytes(4).readUInt32BE())
      item = generate(spec, level, seed, position)
      variant = createHash('sha256')
        .update(
          JSON.stringify([
            item.type,
            item.prompt,
            item.stimulus.text,
            item.stimulus.data,
            item.interaction.options?.map((o) => o.label).sort(),
          ]),
        )
        .digest('hex')
      if (!seen.has(variant)) break
    }
  }
  const id = randomUUID()
  const frozen = snapshot(row, item, id, s.id)
  db.prepare(
    "INSERT INTO session_items(id,session_id,skill_id,exercise_id,position,variant_key,seed,snapshot_json,screen) VALUES(?,?,?,?,?,?,?,?,'question')",
  ).run(
    id,
    s.id,
    s.skill_id,
    row.id,
    position,
    variant,
    seed,
    JSON.stringify(frozen),
  )
}
