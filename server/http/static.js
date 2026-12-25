import { readFile, realpath } from 'node:fs/promises'
import { join, extname, sep } from 'node:path'
import { root } from '../config.js'
import { missing } from './errors.js'
const types = {
  '.svg': 'image/svg+xml',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
}
const base = join(root, 'public')
export async function serve({ req, res, path }) {
  const file = path === '/' ? '/index.html' : path
  if (
    !['GET', 'HEAD'].includes(req.method) ||
    !/^(\/[a-zA-Z0-9_-]+)+\.[a-z0-9]+$/.test(file)
  )
    missing()
  const type = types[extname(file)]
  if (!type) missing()
  const target = await realpath(join(base, file)).catch(() => null)
  if (!target?.startsWith(base + sep)) missing()
  const data = await readFile(target)
  res.writeHead(200, {
    'Content-Type': type + (type.startsWith('text/') ? '; charset=utf-8' : ''),
    'Cache-Control': 'no-cache',
  })
  res.end(req.method === 'HEAD' ? undefined : data)
}
