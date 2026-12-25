import { randomUUID } from 'node:crypto'
import { missing, denied } from '../../http/errors.js'
export function findProfile(db, id) {
  return db
    .prepare('SELECT id,role,code_hash FROM profiles WHERE id=? AND enabled=1')
    .get(id)
}
export function requireAdult(actor) {
  if (actor.role === 'child') denied()
}
const view =
  "SELECT id, first_name AS firstName, avatar, revision FROM profiles WHERE enabled=1 AND role='child' "
export function list(db, actor) {
  if (actor.role === 'child') return db.prepare(view + 'AND id=?').all(actor.id)
  return db
    .prepare(
      view +
        'AND id IN (SELECT child_id FROM supervision WHERE adult_id=?) ORDER BY first_name,id',
    )
    .all(actor.id)
}
export function child(db, actor, id) {
  const profile = list(db, actor).find((row) => row.id === id)
  if (!profile) missing()
  return profile
}
export function insertChild(db, actor, firstName) {
  const id = randomUUID()
  db.prepare(
    "INSERT INTO profiles(id,role,first_name,created_at) VALUES(?,'child',?,?)",
  ).run(id, firstName, new Date().toISOString())
  db.prepare('INSERT INTO accessibility_settings(profile_id) VALUES(?)').run(id)
  db.prepare('INSERT INTO supervision VALUES(?,?)').run(actor.id, id)
  return { ...child(db, actor, id), role: 'child' }
}
