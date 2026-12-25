import Database from 'better-sqlite3'
export function connect(file, create = false) {
  const db = new Database(file, { fileMustExist: !create, timeout: 5000 })
  try {
    db.pragma('foreign_keys=ON')
    db.pragma('synchronous=FULL')
    if (
      db.pragma('journal_mode=WAL', { simple: true }) !== 'wal' ||
      db.pragma('foreign_keys', { simple: true }) !== 1 ||
      !db.prepare("SELECT json_valid('{}')").pluck().get()
    )
      throw Error('SQLite incompatible.')
    return db
  } catch (err) {
    db.close()
    throw err
  }
}
