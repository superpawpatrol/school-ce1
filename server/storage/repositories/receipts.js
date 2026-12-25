import { createHmac } from 'node:crypto'
import { atomic } from '../transaction.js'
import { fail } from '../../http/errors.js'
// Les contrats de l’itération 1 sont plats. Trier aussi les objets imbriqués pour le rejeu.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])]),
    )
  return value
}
export function replay(ctx, work) {
  const { db, key, actor, req, path, body } = ctx
  const token = req.headers['idempotency-key']
  if (!token || !/^[a-zA-Z0-9_-]{1,128}$/.test(token))
    fail(400, 'KEY_REQUIRED', 'Clé de requête manquante ou invalide.')
  const digest = createHmac('sha256', key)
    .update(JSON.stringify([req.method, path, canonical(body)]))
    .digest('hex')
  return atomic(db, () => {
    db.prepare('DELETE FROM request_receipts WHERE created_at < ?').run(
      new Date(Date.now() - 86400000).toISOString(),
    )
    const previous = db
      .prepare(
        'SELECT * FROM request_receipts WHERE actor_id=? AND request_key=?',
      )
      .get(actor.id, token)
    if (previous) {
      if (previous.request_digest !== digest)
        fail(
          409,
          'KEY_CONFLICT',
          'Cette clé correspond déjà à une autre action.',
        )
      return [previous.http_status, JSON.parse(previous.response_json)]
    }
    const [status, data] = work()
    db.prepare('INSERT INTO request_receipts VALUES(?,?,?,?,?,?)').run(
      actor.id,
      token,
      digest,
      status,
      JSON.stringify(data),
      new Date().toISOString(),
    )
    return [status, data]
  })
}
