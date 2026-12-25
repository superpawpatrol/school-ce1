import { fields, checkRevision } from '../http/errors.js'
import {
  latest,
  conflict,
  saveSession,
} from '../storage/repositories/sessions.js'
import { record } from '../storage/repositories/attempts.js'
import { grade, diagnose, advice } from '../pedagogy/grading.js'
import { feedback } from '../pedagogy/feedback.js'
import { decision } from './progress.js'
import { award } from './rewards.js'
import { markAid, tick } from './play.js'
export function assess(ctx, s) {
  const { db, body } = ctx
  fields(body, ['revision', 'sessionId', 'itemId', 'answer'])
  checkRevision(body.revision, s.revision)
  const item = latest(db, s.id)
  if (s.state !== 'active' || item.id !== body.itemId || item.result) conflict()
  const snapshot = JSON.parse(item.snapshot_json)
  const correct = grade(snapshot, body.answer)
  const criteria = diagnose(snapshot, body.answer)
  const guidance = !correct && advice(snapshot, body.answer, criteria)
  // Garder l’ordre des preuves même si l’horloge système recule.
  const previous = db
    .prepare(
      'SELECT max(i.evaluated_at) FROM session_items i JOIN sessions s ON s.id=i.session_id WHERE s.profile_id=? AND i.skill_id=?',
    )
    .pluck()
    .get(s.profile_id, s.skill_id)
  const instant = new Date(
    Math.max(ctx.now(), previous ? Date.parse(previous) + 1 : 0),
  ).toISOString()
  const attempt = record(db, item, correct, instant)
  if (!attempt.terminal) markAid(db, item, 'hint')
  else {
    const result = !correct
      ? 'review'
      : item.aid !== 'none' || attempt.ordinal > 1
        ? 'assisted'
        : 'independent'
    const d = decision(db, s, item, result)
    if (criteria) d.criteria = criteria
    db.prepare(
      "UPDATE session_items SET screen='feedback',result=?,evaluated_at=?,decision_json=? WHERE id=?",
    ).run(result, instant, JSON.stringify(d), item.id)
    award(db, s, item, d)
  }
  tick(ctx, s)
  s.revision++
  saveSession(db, s)
  const updated = latest(db, s.id)
  return [
    201,
    {
      ...attempt,
      screen: updated.screen,
      ...feedback(updated),
      ...(guidance ? { guidance } : {}),
      starsEarned: attempt.terminal ? 1 : 0,
      revision: s.revision,
    },
  ]
}
