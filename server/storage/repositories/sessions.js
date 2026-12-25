import { missing, denied, fail } from '../../http/errors.js'
import { child } from './profiles.js'
import { totals } from './rewards.js'
export function conflict() {
  fail(409, 'TRANSITION', 'Le défi a changé. Retrouve-le depuis ton carnet.')
}
export function player(actor) {
  if (actor.role !== 'child') denied()
}
export function session(db, actor, id) {
  const s = db.prepare('SELECT * FROM sessions WHERE id=?').get(id)
  if (!s) missing()
  child(db, actor, s.profile_id)
  return s
}
export function latest(db, id) {
  return db
    .prepare(
      'SELECT * FROM session_items WHERE session_id=? ORDER BY position DESC LIMIT 1',
    )
    .get(id)
}
export function summary(db, s) {
  const item = latest(db, s.id)
  const { stars, coins, badgeDetails } = totals(db, s.profile_id, s.id)
  return {
    id: s.id,
    skillId: s.skill_id,
    state: s.state,
    size: s.size,
    mode: s.mode,
    timing: s.timing,
    timedMs: s.timed_ms,
    activeMs: s.active_ms,
    revision: s.revision,
    position: item.position,
    screen: item.screen,
    itemId: item.id,
    pending: db
      .prepare(
        "SELECT count(*) FROM session_items WHERE session_id=? AND screen='pending'",
      )
      .pluck()
      .get(s.id),
    stars,
    coinsGranted: coins,
    badgeDetails,
  }
}
export function saveSession(db, s) {
  db.prepare(
    'UPDATE sessions SET revision=@revision,state=@state,mode=@mode,ended_at=@ended_at,timing=@timing,active_ms=@active_ms,timed_ms=@timed_ms WHERE id=@id',
  ).run(s)
}
