import test from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../helpers/database.js'
test('I1-02 • schéma sur disque et intégrité', (t) => {
  const { db } = database(t)
  for (const [kind, count] of [
    ['table', 13],
    ['index', 20],
  ])
    assert.equal(
      db
        .prepare(
          'SELECT count(*) FROM sqlite_master WHERE type=? AND sql IS NOT NULL',
        )
        .pluck()
        .get(kind),
      count,
    )
  assert.equal(db.pragma('journal_mode', { simple: true }), 'wal')
  assert.deepEqual(db.pragma('foreign_key_check'), [])
  assert.equal(db.pragma('integrity_check', { simple: true }), 'ok')
  assert.throws(
    () =>
      db.exec(
        "INSERT INTO accessibility_settings(profile_id) VALUES('absent')",
      ),
    /FOREIGN KEY/,
  )
})
