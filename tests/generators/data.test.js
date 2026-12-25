import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import { data } from '../../server/pedagogy/math/data.js'
check('data.read', ({ values, step }, { kind }, q) => {
  const i = ['chats', 'chiens', 'lapins'].findIndex((x) => q.prompt.includes(x))
  assert.ok(i >= 0)
  if (kind === 'bars')
    return Array(values[i])
      .fill(step)
      .reduce((a, b) => a + b)
  const j = ['CP', 'CE1', 'CE2'].findIndex((x) => q.prompt.includes(x))
  assert.ok(j >= 0)
  return values[i * 3 + j]
})
test('M22-a/b • intersection et graduation', () => {
  assert.equal(answer(data(draws(0, 1, 0, 6, ...Array(7).fill(1)), 1, 1)), 7)
  assert.equal(answer(data(draws(0, 1, 3, 0, 0), 2, 2)), 8)
})
