import { randomUUID, randomBytes, createHash } from 'node:crypto'
import { generate } from '../pedagogy/math/registry.js'
import { selectReading } from '../pedagogy/french/bank.js'
import { snapshot } from '../pedagogy/contracts.js'
import { available } from '../storage/repositories/catalog.js'
import { current } from './progress.js'
import { fail } from '../http/errors.js'
export function catalog(db, profile, domain) {
  return db
    .prepare('SELECT * FROM skills WHERE domain_id=? ORDER BY position')
    .all(domain)
    .map((skill) => {
      const level = current(db, profile, skill.id)?.level ?? 1
      return {
        skillId: skill.id,
        story: skill.story,
        label: skill.label,
        level,
        unlocked: true,
        available: available(db, skill.id, level).length > 0,
        fluencyCapable: Boolean(skill.fluency_capable),
      }
    })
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
  const row =
    rows[0].source === 'bank' ? selectReading(rows, seen, position) : rows[0]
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
