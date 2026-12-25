import { stock } from '../storage/repositories/rewards.js'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { invalid } from '../http/errors.js'
export function nameOf(value) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.trim().length > 60 ||
    /[\p{Cc}]/u.test(value)
  )
    invalid('Choisis un prénom de 1 à 60 caractères.')
  return value.trim().normalize('NFC')
}
export function hashCode(code) {
  if (typeof code !== 'string' || !/^\d{6,12}$/.test(code))
    invalid('Le code doit contenir 6 à 12 chiffres.')
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + scryptSync(code, salt, 64).toString('hex')
}
export function matches(code, stored) {
  const [salt, expected] = (stored ?? '').split(':')
  const actual = scryptSync(code, salt || 'unknown', 64)
  return !!expected && timingSafeEqual(actual, Buffer.from(expected, 'hex'))
}
export function canEquip(db, id, avatar) {
  return (
    avatar === 'renard' ||
    stock(db, id).some((r) => r.owned && r.asset === avatar)
  )
}
