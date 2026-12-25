import { requireAdult, child } from '../../storage/repositories/profiles.js'
import { invalid } from '../errors.js'
import { dashboard } from '../../services/dashboard.js'
export function report({ db, actor, url }) {
  requireAdult(actor)
  const profile = url.searchParams.get('profileId')
  if (!profile) invalid()
  child(db, actor, profile)
  return [200, dashboard(db, profile, url.searchParams)]
}
