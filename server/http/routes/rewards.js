import { child } from '../../storage/repositories/profiles.js'
import { totals } from '../../storage/repositories/rewards.js'
export function rewards({ db, actor, url }) {
  const profile = url.searchParams.get('profileId')
  child(db, actor, profile)
  return [200, { ...totals(db, profile), shop: [] }]
}
