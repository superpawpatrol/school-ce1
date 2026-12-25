import { preferences, save } from '../../storage/repositories/settings.js'
import { child } from '../../storage/repositories/profiles.js'
import { replay } from '../../storage/repositories/receipts.js'
import { validateChanges, stopFluency } from '../../services/preferences.js'
import { checkRevision, invalid } from '../errors.js'
export function settings(ctx) {
  const { actor, db, body, url, req } = ctx
  const reading = req.method === 'GET'
  const id = reading ? url.searchParams.get('profileId') : body.profileId
  if (
    !id ||
    typeof id !== 'string' ||
    (reading && [...url.searchParams].length !== 1)
  )
    invalid()
  child(db, actor, id)
  if (reading) return [200, preferences(db, id)]
  const { profileId, revision, ...changes } = body
  validateChanges(actor, changes)
  return replay(ctx, () => {
    const existing = preferences(db, id)
    checkRevision(revision, existing.revision)
    save(db, { ...existing, ...changes })
    const result = { profileId, ...changes, revision: revision + 1 }
    if (changes.fluencyAllowed === false)
      result.interruptedSessionId = stopFluency(ctx, id)
    return [200, result]
  })
}
