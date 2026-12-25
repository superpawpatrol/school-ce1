import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { dbFile, keyFile, root } from '../config.js'
import { backup } from '../storage/backup.js'
import { connect } from '../storage/connection.js'
process.umask(0o077)
const db = connect(dbFile)
try {
  console.log(
    await backup(
      db,
      readFileSync(keyFile),
      resolve(root, process.argv[2] ?? 'backups'),
    ),
  )
} finally {
  db.close()
}
