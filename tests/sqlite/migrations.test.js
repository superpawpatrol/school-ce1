import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../../server/config.js'
import { database } from '../helpers/database.js'
import { migrate } from '../../server/storage/migrate.js'
test('I1-02 • refus des migrations modifiées et rollback du DDL interrompu', (t) => {
  const { db, dir: directory } = database(t)
  const initial = join(directory, '001_initial.sql')
  writeFileSync(initial, 'SELECT 42;')
  assert.throws(() => migrate(db, { directory }), /modifiée/)
  copyFileSync(join(root, 'db/migrations/001_initial.sql'), initial)
  writeFileSync(
    join(directory, '002_broken.sql'),
    'CREATE TABLE incomplete(id INTEGER); SELECT * FROM absent;',
  )
  assert.throws(() => migrate(db, { directory }), /absent/)
  assert.equal(
    db
      .prepare("SELECT count(*) FROM sqlite_master WHERE name='incomplete'")
      .pluck()
      .get(),
    0,
  )
  assert.equal(
    db.prepare('SELECT count(*) FROM schema_migrations').pluck().get(),
    1,
  )
})
