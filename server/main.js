import { readFileSync } from 'node:fs'
import { app } from './app.js'
import { configuration, dbFile, keyFile } from './config.js'
import { connect } from './storage/connection.js'
import { migrate } from './storage/migrate.js'
process.umask(0o077)
const { port, origin } = configuration()
const db = connect(dbFile)
migrate(db, { checkOnly: true })
const key = readFileSync(keyFile)
if (
  key.length !== 32 ||
  !db
    .prepare("SELECT 1 FROM profiles WHERE role!='child' AND enabled=1")
    .get() ||
  db.prepare('SELECT count(*) FROM domains').pluck().get() !== 2
)
  throw Error('Initialisation incomplète. Exécuter npm run db:init.')
const server = app({ db, key, origin })
server.listen(port, '127.0.0.1', () => console.log('School CE1 • ' + origin))
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => server.close(() => db.close()))
