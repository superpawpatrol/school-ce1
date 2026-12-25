import { profiles } from './routes/profiles.js'
import { settings } from './routes/settings.js'
import { missing, fail, invalid } from './errors.js'
import { readBody } from './json.js'
import { guard } from './csrf.js'
const routes = [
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
  if (ctx.url.search && !(handler === settings && req.method === 'GET'))
    invalid()
  ctx.body = await readBody(req)
  // La connexion délivre une nouvelle identité et invalide le cookie précédent.
  if (path !== '/api/profiles/login') auth.identify(ctx)
  guard(ctx)
  return handler(ctx)
}
