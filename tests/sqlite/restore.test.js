import test from 'node:test'
import assert from 'node:assert/strict'
import { join, dirname } from 'node:path'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dbFile } from '../../server/config.js'
import { assertTestFile } from '../helpers/database.js'
import { server } from '../helpers/server.js'
import { learner, finish, solution } from '../helpers/fixtures.js'
import { backup } from '../../server/storage/backup.js'
import { connect } from '../../server/storage/connection.js'
import { migrate } from '../../server/storage/migrate.js'
import { seed } from '../../server/storage/seed.js'
import { dashboard } from '../../server/services/dashboard.js'
import {
  history,
  attemptsFor,
} from '../../server/storage/repositories/reporting.js'
import { totals, stock } from '../../server/storage/repositories/rewards.js'
import { summary } from '../../server/storage/repositories/sessions.js'
test('I5-10 • chemin de production refusé', () =>
  assert.throws(() => assertTestFile(dbFile), /interdite/))
test('G01-a G09 I5-09 • WAL, profils homonymes, copie isolée et reprise', async (t) => {
  const s = await server(t),
    c = await learner(s)
  await finish(s, c, 'numbers.compare', 7)
  assert.equal(
    (await s.call('rewards', 'POST', { rewardId: 'hat' })).status,
    201,
  )
  assert.equal(
    (
      await s.call('profiles/' + c.id, 'PATCH', {
        revision: 1,
        avatar: 'chapeau-bleu',
      })
    ).status,
    200,
  )
  assert.equal(
    (
      await s.call('settings', 'PATCH', {
        profileId: c.id,
        revision: 1,
        lineGuide: true,
      })
    ).status,
    200,
  )
  let row = (await c.start('calculation.tables')).data
  row.revision = (await c.answer(row, solution(s.db, row.itemId))).data.revision
  row = (await c.step(row, 'next')).data
  row = (await c.step(row, 'pause')).data
  await s.login()
  const other = await s.create()
  function read(db) {
    const session = db.prepare('SELECT * FROM sessions WHERE id=?').get(row.id)
    return {
      session: summary(db, session),
      report: dashboard(db, c.id, new URLSearchParams()),
      history: history(db, row.id),
      attempts: attemptsFor(db, row.id),
      wallet: totals(db, c.id),
      shop: stock(db, c.id),
      profiles: db
        .prepare(
          'SELECT p.id,p.avatar,a.line_guide FROM profiles p JOIN accessibility_settings a ON a.profile_id=p.id ORDER BY p.id',
        )
        .all(),
    }
  }
  const before = read(s.db)
  assert.equal(before.wallet.coins, 2)
  assert.equal(before.session.position, 2)
  assert.equal(before.session.state, 'paused')
  assert.deepEqual(
    before.profiles.find((p) => p.id === other.id),
    { id: other.id, avatar: 'renard', line_guide: 0 },
  )
  assert.deepEqual(
    before.profiles.find((p) => p.id === c.id),
    { id: c.id, avatar: 'chapeau-bleu', line_guide: 1 },
  )
  const key = randomBytes(32)
  assert.equal(s.db.pragma('journal_mode', { simple: true }), 'wal')
  const dir = await backup(s.db, key, join(dirname(s.file), 'copies'))
  assert.deepEqual(readFileSync(join(dir, 'receipts.key')), key)
  const file = join(dir, 'school-ce1.sqlite')
  assertTestFile(file)
  const db = connect(file)
  try {
    for (let i = 0; i < 2; i++) {
      migrate(db)
      seed(db)
    }
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok')
    assert.deepEqual(db.pragma('foreign_key_check'), [])
    assert.deepEqual(read(db), before)
  } finally {
    db.close()
  }
})
