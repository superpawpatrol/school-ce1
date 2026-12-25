import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { dbFile } from '../../server/config.js'
import { connect } from '../../server/storage/connection.js'
import { migrate } from '../../server/storage/migrate.js'
import { seed } from '../../server/storage/seed.js'
export function assertTestFile(file) {
  if (resolve(file) === resolve(dbFile))
    throw Error('Base de production interdite.')
}
export function database(t) {
  const dir = mkdtempSync(join(tmpdir(), 'ce1-'))
  const file = join(dir, 'test.sqlite')
  assertTestFile(file)
  const db = connect(file, true)
  t.after(() => {
    if (db.open) db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  migrate(db)
  seed(db)
  return { dir, file, db }
}
