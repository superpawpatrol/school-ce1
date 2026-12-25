import { report } from './routes/dashboard.js'
import { rewards } from './routes/rewards.js'
import { attempts } from './routes/attempts.js'
import { sessions } from './routes/sessions.js'
import { exercises } from './routes/exercises.js'
import { profiles } from './routes/profiles.js'
import { settings } from './routes/settings.js'
import { missing, fail, invalid } from './errors.js'
import { readBody } from './json.js'
import { guard } from './csrf.js'
const routes = [
  [/^\/api\/exercises(?:\/[\w-]+)?$/, ['GET'], exercises],
  [/^\/api\/sessions$/, ['GET', 'POST'], sessions],
  [/^\/api\/sessions\/[\w-]+$/, ['GET', 'PATCH'], sessions],
  [/^\/api\/attempts$/, ['GET', 'POST'], attempts],
  [/^\/api\/attempts\/observations$/, ['POST'], attempts],
  [/^\/api\/dashboard$/, ['GET'], report],
  [/^\/api\/rewards$/, ['GET', 'POST'], rewards],
  [/^\/api\/profiles$/, ['GET', 'POST'], profiles],
  [/^\/api\/profiles\/(login|logout)$/, ['POST'], profiles],
  [/^\/api\/profiles\/[\w-]+\/select$/, ['POST'], profiles],
  [/^\/api\/profiles\/(?!login$|logout$)[\w-]+$/, ['PATCH'], profiles],
  [/^\/api\/settings$/, ['GET', 'PATCH'], settings],
]
export async function route(ctx) {
  const { req, path, res, auth } = ctx
  const found = routes.find(([re]) => re.test(path))
  if (!found) missing()
  const [, methods, handler] = found
  if (!methods.includes(req.method)) {
    res.setHeader('Allow', methods.join(', '))
    fail(405, 'METHOD', 'Méthode non autorisée.')
  }
  const params = {
    '/api/dashboard': [
      'profileId',
      'skillId',
      'domain',
      'from',
      'to',
      'cursor',
      'limit',
    ],
    '/api/attempts': ['sessionId'],
    '/api/settings': ['profileId'],
    '/api/exercises': ['profileId', 'domain', 'noLocalVoice'],
    '/api/sessions': ['profileId', 'state'],
    '/api/rewards': ['profileId'],
  }
  for (const name of ctx.url.searchParams.keys()) {
    if (
      req.method !== 'GET' ||
      !params[path]?.includes(name) ||
      ctx.url.searchParams.getAll(name).length !== 1
    )
      invalid()
  }
  ctx.body = await readBody(req)
  // La connexion délivre une nouvelle identité et invalide le cookie précédent.
  if (path !== '/api/profiles/login') auth.identify(ctx)
  guard(ctx)
  return handler(ctx)
}
