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
    [...Array(29).fill('fr'), ...Array(22).fill('math')],
  )
  assert.deepEqual(
    db.prepare('SELECT kind FROM rewards ORDER BY kind').pluck().all(),
    ['accessory', 'accessory', ...Array(51).fill('badge'), 'coin', 'star'],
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
  assert.equal(db.prepare('SELECT count(*) FROM exercises').pluck().get(), 762)
  assert.equal(
    db.prepare('SELECT font_px FROM accessibility_settings').pluck().get(),
    24,
  )
  assert.equal(
    db.prepare("SELECT count(*) FROM rewards WHERE kind='badge'").pluck().get(),
    51,
  )
})
test('I3-23 • conserver les pilotes v1 et publier une seule v2 par palier', async (t) => {
  const { db } = database(t)
  const { publish } =
    await import('../../server/storage/repositories/catalog.js')
  const { default: entries } = await import(
    '../../db/seed/math/generators.json',
    { with: { type: 'json' } }
  )
  db.exec("DELETE FROM exercises WHERE source='generator'")
  for (const e of entries.filter((e) => e.version === 2)) {
    publish(db, {
      ...e,
      id: e.id.replace('v2', 'v1'),
      version: 1,
      spec: { ...e.spec, generatorVersion: 1 },
    })
  }
  const read = () =>
    db
      .prepare(
        "SELECT id,spec_json FROM exercises WHERE version=1 AND skill_id IN ('calculation.tables','numbers.compare','numbers.count','fraction.share','fraction.compare') ORDER BY id",
      )
      .all()
  const before = read()
  assert.equal(before.length, 15)
  seed(db)
  seed(db)
  assert.deepEqual(read(), before)
  assert.equal(
    db
      .prepare('SELECT count(*) FROM exercises WHERE published=0')
      .pluck()
      .get(),
    15,
  )
  assert.equal(
    db
      .prepare(
        "SELECT count(*) FROM exercises WHERE published=1 AND source='generator'",
      )
      .pluck()
      .get(),
    66,
  )
})
