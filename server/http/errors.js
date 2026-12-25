export function fail(status, code, message) {
  throw Object.assign(new Error(message), { status, code })
}
export function invalid(message = 'Vérifie les informations saisies.') {
  fail(422, 'INVALID_FIELD', message)
}
export function fields(body, allowed) {
  if (Object.keys(body).some((k) => !allowed.includes(k))) invalid()
}
export function missing() {
  fail(404, 'NOT_FOUND', 'Élément introuvable.')
}
export function denied() {
  fail(
    403,
    'FORBIDDEN',
    'Cette action n’est pas disponible. Demande à un adulte de t’aider.',
  )
}
export function expired() {
  fail(401, 'UNAUTHORIZED', 'Reconnectez-vous pour continuer.')
}
export function checkRevision(given, current) {
  if (!Number.isSafeInteger(given)) invalid()
  if (given !== current)
    throw Object.assign(
      Error('Recharge la page pour retrouver tes derniers réglages.'),
      { status: 409, code: 'STALE_REVISION', currentRevision: current },
    )
}
