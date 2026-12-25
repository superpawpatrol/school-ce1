import { check, assert, test, answer, draws, sign } from '../helpers/oracle.js'
import { shapes } from '../../server/pedagogy/math/geometry.js'
import { grade } from '../../server/pedagogy/grading.js'
check('geometry.shapes', ({ index, angle, scale }, { kind }) => {
  assert.ok(angle >= 0 && angle <= 90 && scale >= 80 && scale <= 100)
  return (
    kind === 'plane'
      ? [
          'carré',
          'rectangle',
          'triangle',
          'triangle rectangle',
          'cercle',
          'disque',
        ]
      : ['cube', 'pavé droit', 'boule']
  )[index]
})
check('geometry.robot', ({ size, start, direction, target }) => {
  assert.notEqual(start, target)
  const dx = (target % size) - (start % size),
    dy = Math.floor(target / size) - Math.floor(start / size),
    moves = []
  function travel(d, n) {
    while (direction !== d) {
      moves.push('left')
      direction = (direction + 3) % 4
    }
    moves.push(...Array(Math.abs(n)).fill('forward'))
  }
  travel(dx > 0 ? 1 : 3, dx)
  travel(dy > 0 ? 2 : 0, dy)
  return moves
})
test('M20-a/b M21-a • orientations, rotation et limites', () => {
  assert.equal(answer(shapes(draws(0, 3, 0), 3, 1)), 'carré')
  assert.equal(answer(shapes(draws(3, 3, 0), 3, 1)), 'triangle rectangle')
  assert.deepEqual(
    [2, 0, 1].map((i) => answer(shapes(draws(i, 0, 0), 3, 3))),
    ['boule', 'cube', 'pavé droit'],
  )
  const q = {
    public: {
      type: 'grid',
      stimulus: { data: { size: 4, start: 9, direction: 0 } },
    },
    evaluation: { expected: 6 },
  }
  assert.ok(grade(q, { moves: ['forward', 'right', 'forward'] }))
  assert.ok(grade(q, { moves: ['right', 'forward', 'left', 'forward'] }))
  assert.throws(() => grade(q, { moves: Array(3).fill('forward') }))
  q.evaluation.expected = 9
  assert.ok(grade(q, { moves: ['left'] }))
})
