import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { dataDir, dbFile, keyFile } from '../config.js'
import { connect } from '../storage/connection.js'
import { migrate } from '../storage/migrate.js'
import { seed } from '../storage/seed.js'
import { setupAdult } from './create-adult.js'
process.umask(0o077)
mkdirSync(dataDir, { recursive: true })
const db = connect(dbFile, true)
try {
  migrate(db)
  seed(db)
  if (!existsSync(keyFile))
    writeFileSync(keyFile, randomBytes(32), { flag: 'wx' })
  await setupAdult(db)
  console.log('La base de School CE1 est prête.')
} finally {
  db.close()
}
