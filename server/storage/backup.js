import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'
export function verify(file) {
  const copy = new Database(file, { readonly: true, fileMustExist: true })
  try {
    if (
      copy.pragma('integrity_check', { simple: true }) !== 'ok' ||
      copy.pragma('foreign_key_check').length
    )
      throw Error('Copie SQLite invalide.')
  } finally {
    copy.close()
  }
}
// Un dossier neuf par copie. La clé accompagne les reçus de requêtes.
export async function backup(db, key, parent) {
  if (!Buffer.isBuffer(key) || key.length !== 32)
    throw Error('Clé absente ou invalide.')
  mkdirSync(parent, { mode: 0o700, recursive: true })
  const dir = mkdtempSync(
    join(
      parent,
      'school-ce1-' + new Date().toISOString().replaceAll(':', '-') + '-',
    ),
  )
  try {
    const file = join(dir, 'school-ce1.sqlite')
    await db.backup(file)
    verify(file)
    writeFileSync(join(dir, 'receipts.key'), key, { mode: 0o600, flag: 'wx' })
    return dir
  } catch (e) {
    rmSync(dir, { recursive: true, force: true })
    throw e
  }
}
