import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { existsSync } from 'node:fs'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const dataDir = join(root, 'data')
export const dbFile = join(dataDir, 'school-ce1.sqlite')
export const keyFile = join(dataDir, 'receipts.key')
export function configuration() {
  const env = join(root, '.env')
  if (existsSync(env)) process.loadEnvFile(env)
  const port = Number(process.env.PORT ?? 3000)
  const origin = process.env.ORIGIN ?? 'http://127.0.0.1:' + port
  const url = new URL(origin)
  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    url.origin !== origin ||
    (url.protocol !== 'https:' && origin !== 'http://127.0.0.1:' + port)
  )
    throw Error('Vérifier PORT et ORIGIN.')
  return { port, origin }
}
