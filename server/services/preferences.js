import { fields, invalid, denied } from '../http/errors.js'
const flag = (value) => typeof value === 'boolean'
const validators = {
  font: (v) => ['Atkinson Hyperlegible', 'Lexend'].includes(v),
  fontPx: (v) => Number.isInteger(v) && v >= 18 && v <= 48,
  lineHeight: (v) => Number.isFinite(v) && v >= 1.5 && v <= 3,
  spacingEm: (v) => Number.isFinite(v) && v > 0 && v <= 0.3,
  lineGuide: flag,
  reducedMotion: flag,
  fluencyAllowed: flag,
  speechRate: (v) => Number.isFinite(v) && v >= 0.5 && v <= 1.5,
}
export function validateChanges(actor, changes) {
  fields(changes, Object.keys(validators))
  if (actor.role === 'child' && 'fluencyAllowed' in changes) denied()
  if (!Object.keys(changes).length) invalid()
  for (const [key, value] of Object.entries(changes))
    if (!validators[key](value)) invalid()
}

import { tick } from './play.js'
import { saveSession } from '../storage/repositories/sessions.js'
// G10 • la révocation s’applique aussi à une séance en pause.
export function stopFluency(ctx, profileId) {
  const s = ctx.db
    .prepare(
      "SELECT * FROM sessions WHERE profile_id=? AND ended_at IS NULL AND mode='fluency'",
    )
    .get(profileId)
  if (!s) return null
  tick(ctx, s)
  s.mode = 'zen'
  s.timing = 'partial'
  s.revision++
  saveSession(ctx.db, s)
  return s.id
}
