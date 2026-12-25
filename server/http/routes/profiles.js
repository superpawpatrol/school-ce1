import { fields, invalid, checkRevision, denied } from '../errors.js'
import {
  list,
  child,
  requireAdult,
  insertChild,
} from '../../storage/repositories/profiles.js'
import { nameOf, canEquip } from '../../services/identity.js'
import { replay } from '../../storage/repositories/receipts.js'
export function profiles(ctx) {
  const { db, actor, auth, req, body, path } = ctx
  if (path === '/api/profiles/login') {
    fields(body, ['adultId', 'code'])
    if (
      typeof body.adultId !== 'string' ||
      body.adultId.length > 48 ||
      typeof body.code !== 'string' ||
      body.code.length > 64
    )
      invalid()
    return auth.login(ctx, body.adultId, body.code)
  }
  if (path === '/api/profiles/logout') {
    fields(body, [])
    auth.drop(ctx)
    return [204]
  }
  if (req.method === 'GET') return [200, { items: list(db, actor) }]
  if (path === '/api/profiles') {
    requireAdult(actor)
    fields(body, ['firstName', 'avatar'])
    if (body.avatar !== undefined && body.avatar !== 'renard') invalid()
    return replay(ctx, () => [
      201,
      insertChild(db, actor, nameOf(body.firstName)),
    ])
  }
  const id = path.split('/')[3]
  const current = child(db, actor, id)
  if (req.method === 'POST') {
    requireAdult(actor)
    fields(body, [])
    return auth.issue(ctx, id, 'child')
  }
  fields(body, ['avatar', 'firstName', 'revision'])
  if ('firstName' in body) requireAdult(actor)
  if (!('avatar' in body || 'firstName' in body)) invalid()
  if ('avatar' in body && !canEquip(db, id, body.avatar)) denied()
  return replay(ctx, () => {
    checkRevision(body.revision, current.revision)
    db.prepare(
      'UPDATE profiles SET first_name=?,avatar=?,revision=revision+1 WHERE id=?',
    ).run(
      'firstName' in body ? nameOf(body.firstName) : current.firstName,
      body.avatar ?? current.avatar,
      id,
    )
    return [200, child(db, actor, id)]
  })
}
