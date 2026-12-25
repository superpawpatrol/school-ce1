import { player, session } from '../../storage/repositories/sessions.js'
import { replay } from '../../storage/repositories/receipts.js'
import { invalid } from '../errors.js'
import { assess } from '../../services/assessment.js'
export function attempts(ctx) {
  const { actor, body, db } = ctx
  player(actor)
  if (typeof body.sessionId !== 'string') invalid()
  return replay(ctx, () => assess(ctx, session(db, actor, body.sessionId)))
}
