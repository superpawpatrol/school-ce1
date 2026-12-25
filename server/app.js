import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { authStore } from './http/auth.js'
import { route } from './http/router.js'
import { serve } from './http/static.js'
import { send } from './http/json.js'
import { guard } from './http/csrf.js'
import { missing } from './http/errors.js'
export function app({ db, key, origin, now }) {
  const ticks = new Map()
  const auth = authStore(origin?.startsWith('https:'), now)
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
    )
    try {
      const expected = origin ?? 'http://127.0.0.1:' + server.address().port
      if (
        !req.url.startsWith('/') ||
        req.url.startsWith('//') ||
        req.url.includes('..') ||
        req.url.includes('\\')
      )
        missing()
      const url = new URL(req.url, expected)
      const ctx = {
        ticks,
        now: now ?? Date.now,
        req,
        res,
        db,
        key,
        url,
        origin: expected,
        path: url.pathname,
        auth,
        sid: req.headers.cookie?.match(
          /(?:^|; *)sid=([a-f0-9]{64})(?:;|$)/,
        )?.[1],
      }
      guard(ctx)
      if (ctx.path === '/api' || ctx.path.startsWith('/api/'))
        send(res, ...(await route(ctx)))
      else await serve(ctx)
    } catch (e) {
      const status =
        e.status ??
        (['SQLITE_BUSY', 'SQLITE_LOCKED', 'SQLITE_FULL'].includes(e.code)
          ? 503
          : 500)
      send(res, status, {
        error: {
          requestId: randomUUID(),
          code: e.status ? e.code : 'UNAVAILABLE',
          message: e.status
            ? e.message
            : 'Une difficulté est survenue. Réessaie dans un instant.',
          currentRevision: e.currentRevision,
          sessionId: e.sessionId,
        },
      })
    }
  })
  return server
}
