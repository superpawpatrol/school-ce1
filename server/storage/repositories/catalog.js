import { validateExercise } from '../../pedagogy/contracts.js'
export function publish(db, entry) {
  const { id, skillId, variant, level, version, source, spec } = entry
  validateExercise(
    entry,
    db.prepare('SELECT * FROM skills WHERE id=?').get(skillId),
  )
  const previous = db.prepare('SELECT * FROM exercises WHERE id=?').get(id)
  const json = JSON.stringify(spec)
  if (previous) {
    if (
      previous.spec_json !== json ||
      previous.skill_id !== skillId ||
      previous.version !== version ||
      previous.variant !== variant ||
      previous.level !== level ||
      previous.source !== source
    )
      throw Error('Créer une nouvelle version pour ' + id)
    return
  }
  db.prepare(
    'UPDATE exercises SET published=0 WHERE skill_id=? AND variant=? AND version<?',
  ).run(skillId, variant, version)
  db.prepare('INSERT INTO exercises VALUES(?,?,?,?,?,?,?,1)').run(
    id,
    skillId,
    variant,
    version,
    level,
    source,
    json,
  )
}
export function available(db, skill, level) {
  return db
    .prepare(
      'SELECT e.*, s.domain_id,s.story FROM exercises e JOIN skills s ON s.id=e.skill_id WHERE skill_id=? AND level=? AND published=1 ORDER BY e.id',
    )
    .all(skill, level)
}
