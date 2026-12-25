import test from 'node:test'
import assert from 'node:assert/strict'
import { decide } from '../../server/pedagogy/adaptation.js'
function next(
  last,
  id,
  result = 'independent',
  session = 'a',
  eligible = true,
) {
  return decide(last, { id, result, session, variant: String(id) }, eligible)
}
test('I2-11 G03-a/b G08 • quatre statuts, reprise, répétitions et bornes', () => {
  let d = next(null, 0, 'review', 'a', false)
  assert.equal(d.status, 'unassessed')
  d = next(d, 1)
  assert.equal(d.status, 'learning')
  d = next(d, 1, 'independent', 'a', false)
  assert.equal(d.window.length, 1)
  d = next(next(d, 2), 3)
  assert.equal(d.level, 2)
  assert.equal(d.window.length, 0)
  d = next(d, 30, 'assisted')
  assert.equal(d.level, 2)
  d = next(next(d, 4, 'review'), 5, 'review')
  assert.equal(d.level, 1)
  assert.equal(d.status, 'review')
  d = next(d, 6, 'review')
  assert.equal(d.level, 1)
  for (let i = 7; i <= 17; i++) d = next(d, i)
  assert.equal(d.level, 3)
  assert.equal(d.status, 'learning')
  d = next(d, 18, 'independent', 'b')
  assert.equal(d.status, 'acquired')
  d = next(d, 19, 'assisted', 'b')
  assert.equal(d.status, 'learning')
})
