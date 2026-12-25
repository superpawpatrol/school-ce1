import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { randomBytes } from 'node:crypto'
import { server, serveTestDatabase } from '../helpers/server.js'
import { learner, solution } from '../helpers/fixtures.js'
import { backup, verify } from '../../server/storage/backup.js'
import { connect } from '../../server/storage/connection.js'
import { assertTestFile } from '../helpers/database.js'

// I5-13 : exécuter les scripts livrés sur une copie d'une séance réelle de test.
// Le dossier data de la famille ne fait jamais partie de la copie.
test('G01-a G09-a T01-b • réinitialiser deux fois et reprendre sur une autre instance', async (t) => {
  const source = await server(t)
  const child = await learner(source)
  let row = (await child.start('numbers.compare')).data
  row.revision = (
    await child.answer(row, solution(source.db, row.itemId))
  ).data.revision
  row = (await child.step(row, 'next')).data
  row = (await child.step(row, 'pause')).data
  assert.equal(row.position, 2)
  const key = randomBytes(32)
  const dir = await backup(source.db, key, join(dirname(source.file), 'copies'))
  const root = join(dirname(source.file), 'reprise')
  mkdirSync(root)
  for (const entry of ['package.json', 'server', 'db'])
    cpSync(entry, join(root, entry), { recursive: true })
  symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'junction')
  const data = join(root, 'data')
  mkdirSync(data)
  for (const name of ['school-ce1.sqlite', 'receipts.key'])
    cpSync(join(dir, name), join(data, name))
  const file = join(data, 'school-ce1.sqlite')
  assertTestFile(file)
  for (let i = 0; i < 2; i++) {
    execFileSync(process.execPath, ['server/scripts/db-init.js'], {
      cwd: root,
      timeout: 15000,
    })
    verify(file)
    assert.deepEqual(readFileSync(join(data, 'receipts.key')), key)
  }
  const db = connect(file)
  try {
    const restored = await serveTestDatabase(
      t,
      db,
      file,
      readFileSync(join(data, 'receipts.key')),
    )
    assert.equal((await restored.login()).status, 200)
    assert.equal(
      (await restored.call('profiles/' + child.id + '/select', 'POST')).status,
      200,
    )
    const session = 'sessions/' + row.id
    assert.deepEqual((await restored.call(session)).data, row)
    const resumed = (
      await restored.call(session, 'PATCH', {
        action: 'resume',
        revision: row.revision,
      })
    ).data
    assert.equal(resumed.state, 'active')
    assert.equal(resumed.itemId, row.itemId)
    assert.equal(resumed.stars, 1)
    assert.equal(db.prepare('SELECT count(*) FROM attempts').pluck().get(), 1)
    assert.deepEqual((await source.call(session)).data, row)
  } finally {
    db.close()
  }
})
