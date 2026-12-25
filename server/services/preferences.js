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
