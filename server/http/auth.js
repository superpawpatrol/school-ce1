import { randomBytes } from 'node:crypto'
import { findProfile } from '../storage/repositories/profiles.js'
import { matches } from '../services/identity.js'
import { expired, fail } from './errors.js'

const token = () => randomBytes(32).toString('hex')
export function authStore(secure, now = Date.now) {
  const sessions = new Map(),
    failures = new Map()
  function drop(ctx) {
    sessions.delete(ctx.sid)
    ctx.res.setHeader(
      'Set-Cookie',
      'sid=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' +
        (secure ? '; Secure' : ''),
    )
  }
  function issue(ctx, id, role) {
    sessions.delete(ctx.sid)
    const sid = token(),
      csrf = token()
    sessions.set(sid, { id, role, csrf, last: now() })
    ctx.res.setHeader(
      'Set-Cookie',
      'sid=' +
        sid +
        '; Path=/; HttpOnly; SameSite=Strict' +
        (secure ? '; Secure' : ''),
    )
    return [200, { id, role, csrf }]
  }
  function prune() {
    const time = now()
    for (const [sid, s] of sessions)
      if (time - s.last >= (s.role === 'child' ? 60 : 15) * 60000)
        sessions.delete(sid)
  }
  function identify(ctx) {
    prune()
    const session = sessions.get(ctx.sid)
    if (!session) expired()
    const profile = findProfile(ctx.db, session.id)
    if (!profile || profile.role !== session.role) {
      drop(ctx)
      expired()
    }
    session.last = now()
    ctx.actor = session
  }
  function login(ctx, id, code) {
    prune()
    const time = now()
    for (const [k, v] of failures)
      if (time - v.start >= 900000) failures.delete(k)
    const key = JSON.stringify([id, ctx.req.headers.origin])
    const entry = failures.get(key) ?? { start: time, count: 0 }
    if (entry.count >= 5) {
      ctx.res.setHeader(
        'Retry-After',
        Math.ceil((entry.start + 900000 - time) / 1000),
      )
      fail(429, 'WAIT', 'Trop d’essais. Réessayez un peu plus tard.')
    }
    const profile = findProfile(ctx.db, id)
    if (!matches(code, profile?.code_hash)) {
      entry.count++
      failures.set(key, entry)
      fail(401, 'LOGIN', 'Vérifiez votre identifiant et votre code.')
    }
    failures.delete(key)
    return issue(ctx, profile.id, profile.role)
  }
  return { issue, login, identify, drop }
}
