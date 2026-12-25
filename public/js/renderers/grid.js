import { action } from '../components/controls.js'
import { node, viewport } from './diagram.js'
export function grid(
  area,
  {
    stimulus: {
      data: { size, start, target, direction },
    },
  },
) {
  const table = node('table', '', 'chart board'),
    moves = []
  let pos = start,
    dir = direction
  for (let y = -1; y < size; y++) {
    const row = table.insertRow()
    for (let x = -1; x < size; x++)
      row.append(
        node(
          x < 0 || y < 0 ? 'th' : 'td',
          x < 0 ? (y < 0 ? '' : y + 1) : y < 0 ? 'ABCDEF'[x] : '',
        ),
      )
  }
  const status = node('output')
  function paint() {
    table.querySelectorAll('td').forEach((cell, i) => {
      cell.textContent = i === pos ? '↑→↓←'[dir] : i === target ? '◎' : ''
      cell.classList.toggle('goal', i === target)
    })
    status.textContent =
      'ABCDEF'[pos % size] +
      (1 + Math.floor(pos / size)) +
      ' vers ' +
      ['le haut', 'la droite', 'le bas', 'la gauche'][dir]
  }
  function move(name) {
    if (moves.length >= 256)
      throw Error('Repars du début pour essayer un autre chemin.')
    if (name === 'forward') {
      const x = (pos % size) + [0, 1, 0, -1][dir],
        y = Math.floor(pos / size) + [-1, 0, 1, 0][dir]
      if (x < 0 || x >= size || y < 0 || y >= size)
        throw Error('Voici le bord. Essaie de tourner.')
      pos = y * size + x
    } else dir = (dir + (name === 'left' ? 3 : 1)) % 4
    moves.push(name)
    paint()
  }
  const controls = node('div', '', 'row')
  controls.append(
    action('Tourner à gauche', () => move('left')),
    action('Avancer', () => move('forward')),
    action('Tourner à droite', () => move('right')),
  )
  area.append(
    viewport(table, 'Quadrillage'),
    status,
    controls,
    action('Repartir du début', () => {
      pos = start
      dir = direction
      moves.length = 0
      paint()
    }),
  )
  paint()
  return () => {
    if (!moves.length) throw Error('Fais bouger ton robot.')
    return { moves }
  }
}
