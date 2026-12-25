import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { database } from '../helpers/database.js'
import { publish } from '../../server/storage/repositories/catalog.js'
import { createItem } from '../../server/services/catalog.js'
import { generate } from '../../server/pedagogy/math/registry.js'
import { insertChild } from '../../server/storage/repositories/profiles.js'
import { adults } from '../helpers/fixtures.js'
const read = (file) =>
  JSON.parse(
    readFileSync(new URL('../../db/seed/' + file + '.json', import.meta.url)),
  )
test('I2-01 T03-a • rejeter une référence absente, une solution absente ou une source arbitraire', (t) => {
  const { db } = database(t)
  for (const change of [
    (s) => delete s.provenance.page,
    (s) => delete s.evaluation.expected,
    (s) => delete s.evaluation,
    (s) => (s.evaluation.expected = 'absent'),
  ]) {
    const row = read('french/reading')[0]
    change(row.spec)
    assert.throws(() => publish(db, row), /invalide|incomplet/)
  }
  const row = read('math/generators')[0]
  row.spec.generator = 'inconnu'
  assert.throws(() => publish(db, row))
})
test('I2-01 T03-b • publication v2 sans altération de la présentation v1', (t) => {
  const { db } = database(t)
  adults(db)
  const profile = insertChild(db, { id: 'test', role: 'parent' }, 'Camille')
  const s = { id: 's', skill_id: 'reading.pronoun', profile_id: profile.id }
  db.prepare(
    "INSERT INTO sessions(id,skill_id,profile_id,state,size,started_at) VALUES(@id,@skill_id,@profile_id,'active',5,'2026')",
  ).run(s)
  createItem(db, s, 1)
  const before = db
    .prepare('SELECT snapshot_json FROM session_items')
    .pluck()
    .get()
  const row = read('french/reading')[0]
  assert.equal(JSON.parse(before).public.exerciseId, row.id)
  row.spec.prompt = 'Qui est entré dans la grotte ?'
  assert.throws(() => publish(db, row), /nouvelle version/)
  publish(db, { ...row, version: 2, id: 'v2' })
  assert.equal(
    db.prepare('SELECT snapshot_json FROM session_items').pluck().get(),
    before,
  )
  assert.equal(
    db
      .prepare('SELECT published FROM exercises WHERE id=?')
      .pluck()
      .get(row.id),
    0,
  )
})
test('I2-02 • trois pilotes et au moins cinq variantes par palier', () => {
  for (const { spec, level } of read('math/generators')) {
    const seen = new Set()
    for (let n = 0; n < 100; n++) {
      const q = generate(spec, level, n * 19937, 1 + (n % 5))
      assert.deepEqual(q, generate(spec, level, n * 19937, 1 + (n % 5)))
      seen.add(JSON.stringify(q.stimulus))
    }
    assert.ok(seen.size >= 5)
  }
  for (const level of [1, 2, 3])
    assert.ok(
      new Set(
        read('french/reading')
          .filter((x) => x.level === level)
          .map((x) => x.spec.stimulus.text),
      ).size >= 5,
    )
})
