import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../config.js'
import { atomic } from './transaction.js'

export function migrate(
  db,
  { directory = join(root, 'db/migrations'), checkOnly = false } = {},
) {
  const files = readdirSync(directory)
    .filter((f) => f.endsWith('.sql'))
    .sort()
  const exists = db
    .prepare(
      "SELECT 1 FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
    )
    .get()
  const applied = exists
    ? db.prepare('SELECT * FROM schema_migrations ORDER BY version').all()
    : []
  if (!files.length || applied.length > files.length)
    throw Error('Inventaire des migrations incohérent.')
  for (const [i, file] of files.entries()) {
    const version = i + 1
    if (!file.startsWith(String(version).padStart(3, '0') + '_'))
      throw Error('Numérotation incorrecte.')
    const sql = readFileSync(join(directory, file), 'utf8')
    const checksum = createHash('sha256').update(sql).digest('hex')
    const record = applied[i]
    if (record) {
      if (record.version !== version || record.checksum !== checksum)
        throw Error('Migration modifiée : ' + file)
      continue
    }
    if (checkOnly)
      throw Error('Migration en attente. Exécuter npm run db:init.')
    atomic(db, () => {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations VALUES(?,?,?)').run(
        version,
        checksum,
        new Date().toISOString(),
      )
    })
  }
}
