import test from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../helpers/database.js'
import { seed } from '../../server/storage/seed.js'
import { migrate } from '../../server/storage/migrate.js'
import { createAdult, setupAdult } from '../../server/scripts/create-adult.js'
test('I1-03/05 • catalogue idempotent et premier adulte conservé', async (t) => {
  const { db } = database(t)
  assert.equal(db.prepare('SELECT count(*) FROM profiles').pluck().get(), 0)
  createAdult(db, 'adult', 'Test', '651874')
  const row = db.prepare('SELECT * FROM profiles').get()
  assert.notEqual(row.code_hash, '651874')
  migrate(db)
  seed(db)
  await setupAdult(db)
  assert.deepEqual(db.prepare('SELECT * FROM profiles').all(), [row])
  assert.deepEqual(
    db.prepare('SELECT domain_id FROM skills ORDER BY domain_id').pluck().all(),
    ['fr', 'math', 'math'],
  )
  assert.deepEqual(
    db.prepare('SELECT kind FROM rewards ORDER BY kind').pluck().all(),
    ['badge', 'badge', 'badge', 'coin', 'star'],
  )
})

test('I2-02 • mise à niveau du catalogue I1 sans perdre les préférences', (t) => {
  const { db } = database(t)
  db.exec(`DELETE FROM exercises;
 DELETE FROM rewards WHERE kind='badge';
 DELETE FROM skills WHERE story='M09';
 INSERT INTO profiles(id,role,first_name,created_at) VALUES('p','child','Lina','2026');
 INSERT INTO accessibility_settings(profile_id,font_px) VALUES('p',24);`)
  seed(db)
  seed(db)
  assert.equal(db.prepare('SELECT count(*) FROM exercises').pluck().get(), 30)
  assert.equal(
    db.prepare('SELECT font_px FROM accessibility_settings').pluck().get(),
    24,
  )
  assert.equal(
    db.prepare("SELECT count(*) FROM rewards WHERE kind='badge'").pluck().get(),
    3,
  )
})
