import { observe } from '../../pedagogy/french/observation.js'
import { player, session } from '../../storage/repositories/sessions.js'
import { replay } from '../../storage/repositories/receipts.js'
import { invalid } from '../errors.js'
import { assess } from '../../services/assessment.js'
export function attempts(ctx) {
  const { actor, body, db } = ctx
  if (ctx.path === '/api/attempts/observations') return observe(ctx)
  player(actor)
  if (typeof body.sessionId !== 'string') invalid()
  return replay(ctx, () => assess(ctx, session(db, actor, body.sessionId)))
}
