import { denied } from './errors.js'
export function guard({ req, origin, actor }) {
  if (req.headers.host !== new URL(origin).host) denied()
  if (req.headers.origin && req.headers.origin !== origin) denied()
  if (!['GET', 'HEAD'].includes(req.method)) {
    if (req.headers.origin !== origin) denied()
    if (actor && actor.csrf !== req.headers['x-csrf-token']) denied()
  }
}
