import { history } from '../../storage/repositories/reporting.js'
import { pending } from '../../pedagogy/french/observation.js'
import { child } from '../../storage/repositories/profiles.js'
import { replay } from '../../storage/repositories/receipts.js'
import {
  player,
  session,
  summary,
} from '../../storage/repositories/sessions.js'
import { start, change } from '../../services/play.js'
import { invalid } from '../errors.js'
export function sessions(ctx) {
  const { db, url, actor, req, path } = ctx
  const id = path.split('/')[3]
  if (req.method !== 'GET') {
    player(actor)
    return replay(ctx, () =>
      id ? change(ctx, session(db, actor, id)) : start(ctx),
    )
  }
  if (id) {
    const data = summary(db, session(db, actor, id))
    if (actor.role !== 'child') data.items = history(db, id)
    return [200, data]
  }
  const profile = url.searchParams.get('profileId')
  if (profile && url.searchParams.get('state') === 'pending')
    return pending(db, actor, profile)
  if (!profile || url.searchParams.get('state') !== 'open') invalid()
  child(db, actor, profile)
  const items = db
    .prepare('SELECT * FROM sessions WHERE profile_id=? AND ended_at IS NULL')
    .all(profile)
    .map((s) => summary(db, s))
  return [200, { items, nextCursor: null }]
}
