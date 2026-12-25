import { fail } from './errors.js'
export async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 65536) fail(413, 'TOO_LARGE', 'Données trop volumineuses.')
    chunks.push(chunk)
  }
  if (!size) return {}
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json')
    fail(415, 'JSON_REQUIRED', 'Format JSON attendu.')
  try {
    const obj = JSON.parse(Buffer.concat(chunks).toString())
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
  } catch {}
  fail(400, 'BAD_JSON', 'Vérifie le format de la demande.')
}
export function send(res, status, value) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(status === 204 ? undefined : JSON.stringify(value))
}
