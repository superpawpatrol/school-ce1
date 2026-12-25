import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import { additive, groups } from '../../server/pedagogy/math/problems.js'
import { server } from '../helpers/server.js'
import { returning } from '../helpers/fixtures.js'
check('problems.additive', (_, { text }) => {
  const [x, y, z] = text.match(/\d+/g).map(Number)
  return text.includes('perles')
    ? { steps: [x - y], unit: 'perles' }
    : { steps: z ? [x + y, x + y - z] : [x + y], unit: 'cartes' }
})
check('problems.groups', (_, { text }) => {
  const [x, y, z] = text.match(/\d+/g).map(Number)
  if (text.includes('billes'))
    return {
      steps: [x / y],
      unit: text.includes('par sachet') ? 'billes' : 'sachets',
    }
  return { steps: z ? [x * y, x * y + z] : [x * y], unit: 'crayons' }
})
test('M15-a/b M16-a/b • unités et étapes', () => {
  assert.deepEqual(answer(additive(draws(9, 6, 0), 1, 1)), {
    unit: 'perles',
    steps: [11],
  })
  assert.deepEqual(answer(additive(draws(10, 7, 4), 1, 3)), {
    unit: 'cartes',
    steps: [20, 15],
  })
  assert.deepEqual(answer(groups(draws(2, 4, 0), 3, 1)), {
    unit: 'billes',
    steps: [6],
  })
  assert.deepEqual(answer(groups(draws(2, 4, 0), 3, 2)), {
    unit: 'sachets',
    steps: [4],
  })
})
test('M16-b • un indice, deux étapes, une seule décision SQLite', async (t) => {
  const s = await server(t),
    c = await returning(s),
    row = (await c.start('problems.groups')).data
  const { evaluation, ...q } = groups(draws(1, 4, 1), 3, 4)
  s.db
    .prepare('UPDATE session_items SET snapshot_json=? WHERE id=?')
    .run(JSON.stringify({ evaluation, public: q }), row.itemId)
  const hinted = (await c.step(row, 'hint')).data
  const result = await c.answer(hinted, { steps: [18, 20], unit: 'crayons' })
  assert.equal(result.data.result, 'assisted')
  assert.equal(
    s.db
      .prepare(
        'SELECT count(*) FROM session_items WHERE decision_json IS NOT NULL',
      )
      .pluck()
      .get(),
    1,
  )
  assert.equal(s.db.prepare('SELECT count(*) FROM attempts').pluck().get(), 1)
})
