import { player } from '../../storage/repositories/sessions.js'
import { replay } from '../../storage/repositories/receipts.js'
import { purchase } from '../../services/rewards.js'
import { child } from '../../storage/repositories/profiles.js'
import { totals, stock } from '../../storage/repositories/rewards.js'
export function rewards(ctx) {
  const { db, actor, url, req } = ctx
  if (req.method === 'POST') {
    player(actor)
    child(db, actor, actor.id)
    return replay(ctx, () => purchase(ctx))
  }
  const profile = url.searchParams.get('profileId')
  child(db, actor, profile)
  return [200, { ...totals(db, profile), shop: stock(db, profile) }]
}
