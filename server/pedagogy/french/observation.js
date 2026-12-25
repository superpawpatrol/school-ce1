import { fields, invalid, checkRevision, missing } from '../../http/errors.js'
import { requireAdult, child } from '../../storage/repositories/profiles.js'
import {
  session,
  conflict,
  saveSession,
} from '../../storage/repositories/sessions.js'
import { replay } from '../../storage/repositories/receipts.js'
import { grant } from '../../storage/repositories/rewards.js'
import { decision, evaluationTime } from '../../services/progress.js'
export const criteria = ['accuracy', 'punctuation', 'expression']
export function submit(db, s, item) {
  if (
    JSON.parse(item.snapshot_json).public.type !== 'observation' ||
    !['question', 'hint'].includes(item.screen)
  )
    conflict()
  db.prepare("UPDATE session_items SET screen='pending' WHERE id=?").run(
    item.id,
  )
  grant(db, s, 'star', item.id)
}
export function pending(db, actor, profile) {
  requireAdult(actor)
  child(db, actor, profile)
  const items = db
    .prepare(
      `SELECT i.id AS itemId,s.revision,s.ended_at AS endedAt,
 json_extract(i.snapshot_json,'$.public.stimulus.text') AS passage
 FROM session_items i JOIN sessions s ON s.id=i.session_id
 WHERE s.profile_id=? AND s.ended_at IS NOT NULL AND i.screen='pending' ORDER BY s.ended_at,i.position`,
    )
    .all(profile)
  return [200, { items }]
}
export function observe(ctx) {
  const { db, actor, body } = ctx
  requireAdult(actor)
  fields(body, ['itemId', 'revision', 'rubric'])
  const { rubric, itemId, revision } = body
  if (
    typeof itemId !== 'string' ||
    !rubric ||
    typeof rubric !== 'object' ||
    Array.isArray(rubric)
  )
    invalid()
  fields(rubric, criteria)
  if (criteria.some((k) => typeof rubric[k] !== 'boolean')) invalid()
  const item = db.prepare('SELECT * FROM session_items WHERE id=?').get(itemId)
  if (!item) missing()
  // La supervision doit encore être valide pour rejouer un reçu.
  const s = session(db, actor, item.session_id)
  return replay(ctx, () => {
    checkRevision(revision, s.revision)
    if (
      !s.ended_at ||
      item.screen !== 'pending' ||
      item.result ||
      JSON.parse(item.snapshot_json).public.type !== 'observation'
    )
      conflict()
    const result = ['target_audio', 'both'].includes(item.aid)
      ? 'audio_only'
      : !criteria.every((k) => rubric[k])
        ? 'review'
        : item.aid === 'hint'
          ? 'assisted'
          : 'independent'
    const d = decision(db, s, item, result)
    d.rubric = rubric
    const evaluatedAt = evaluationTime(ctx, s)
    db.prepare(
      "UPDATE session_items SET screen='done',observer_id=?,evaluated_at=?,result=?,decision_json=? WHERE id=?",
    ).run(actor.id, evaluatedAt, result, JSON.stringify(d), item.id)
    if (d.eligible && d.status === 'acquired') grant(db, s, 'badge', item.id)
    s.revision++
    saveSession(db, s)
    return [
      201,
      {
        itemId,
        result,
        observerId: actor.id,
        evaluatedAt,
        revision: s.revision,
      },
    ]
  })
}
