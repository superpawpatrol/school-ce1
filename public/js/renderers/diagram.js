import { action } from '../components/controls.js'
export function node(tag, text = '', cls = '') {
  const e = document.createElement(tag)
  e.className = cls
  e.textContent = text
  return e
}
// Préserver les distances entre repères quand la police grandit.
export function viewport(content, label) {
  const box = node('div', '', 'visual-scroll')
  box.tabIndex = 0
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', label)
  box.append(content)
  return box
}
function band(d, a = 0, interactive = false) {
  const el = node('div', '', 'band')
  for (let i = 0; i < d; i++) {
    const cell = interactive
      ? action('', () => set(!cell.matches('[aria-pressed=true]')))
      : node('span')
    function set(active) {
      cell.textContent = active ? '✓' : ''
      if (interactive) {
        cell.setAttribute('aria-label', 'Part ' + (i + 1))
        cell.setAttribute('aria-pressed', active)
      } else cell.classList.toggle('filled', active)
    }
    set(i < a)
    el.append(cell)
  }
  return el
}
export function fraction(
  area,
  {
    stimulus: {
      kind,
      data: { a, d, op },
    },
  },
) {
  if (kind === 'share') {
    area.append(viewport(band(d, a), 'Parts égales'))
    const fields = [
      'Numérateur · parts coloriées',
      'Dénominateur · toutes les parts',
    ].map((name) => {
      const label = node('label', name),
        field = node('input')
      field.inputMode = 'numeric'
      field.maxLength = 2
      label.append(field)
      area.append(label)
      return field
    })
    return () => {
      if (fields.some((f) => !/^\d+$/.test(f.value)))
        throw Error('Écris les deux nombres de la fraction.')
      return { numerator: +fields[0].value, denominator: +fields[1].value }
    }
  }
  const el = band(d, op === '−' ? a : 0, true)
  area.append(viewport(el, 'Parts à colorier'))
  return () => ({
    numerator: el.querySelectorAll('[aria-pressed=true]').length,
    denominator: d,
  })
}
function shape(area, { index, scale, angle }, solid) {
  // Tracés sans étiquette de réponse. Les dimensions changent, les propriétés restent.
  const plane = [
    'M-45 -45H45V45H-45Z',
    'M-60 -34H60V34H-60Z',
    'M-60 40L0 -52L60 40Z',
    'M-50 42V-48L54 42Z M-50 27H-35V42',
    'M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0',
  ]
  const box = [
    'M-50 -26H22V46H-50Z M-50 -26l28 -20H50V26L22 46M22 -26L50 -46',
    'M-66 -15H39V35H-66Z M-66 -15l27 -20H66V15L39 35M39 -15L66 -35',
  ]
  const figure = node('div', '', 'figure')
  const path = solid ? (box[index] ?? plane[4]) : (plane[index] ?? plane[4])
  figure.innerHTML =
    '<svg width="230" viewBox="-82 -82 164 164" aria-hidden="true"><defs><radialGradient id="round" cx=".32" cy=".29" r=".75"><stop stop-color="#fff5ce"/><stop offset="1" stop-color="#50867c"/></radialGradient></defs><path stroke="currentColor" stroke-width="3"/></svg>'
  const outline = figure.querySelector('path')
  outline.setAttribute('d', path)
  outline.setAttribute(
    'transform',
    'rotate(' + angle + ') scale(' + scale / 100 + ')',
  )
  outline.setAttribute(
    'fill',
    solid && index === 2 ? 'url(#round)' : index === 5 ? '#80bfb4' : 'none',
  )
  area.append(figure)
}
function graph(area, kind, { values, step }) {
  const animals = ['Chats', 'Chiens', 'Lapins']
  const table = node('table', '', 'chart ' + kind)
  function add(cells, header = false) {
    const row = table.insertRow()
    cells.forEach((v, i) => {
      const el = node(i && !header ? 'td' : 'th', v)
      if (el.tagName === 'TH') el.scope = header ? 'col' : 'row'
      row.append(el)
    })
    return row
  }
  if (kind === 'table') {
    add(['Classe', 'CP', 'CE1', 'CE2'], true)
    animals.forEach((n, i) => add([n, ...values.slice(i * 3, i * 3 + 3)]))
  } else {
    add(['Votes', ...animals], true)
    for (let i = 5; i > 0; i--) {
      const row = add([i * step, '', '', ''])
      values.forEach((v, j) => {
        if (v >= i) row.cells[j + 1].append(node('span', '▰', 'bar'))
      })
    }
    add([0, '', '', ''])
  }
  area.append(viewport(table, 'Données'))
}
export function diagram(area, { stimulus: { kind, data }, hint }) {
  if (!data) return
  const { a, b, c, d, e, u, size, index, reverse, start, step } = data
  switch (kind) {
    case 'blocks': {
      let h = c,
        t = d,
        v = u
      const sum = node('output')
      const regroup = action('Échanger par 10', () => {
        if (v >= 10) {
          v -= 10
          t++
        } else if (t >= 10) {
          t -= 10
          h++
        }
        paint()
      })
      function paint() {
        sum.textContent =
          h + ' centaines · ' + t + ' dizaines · ' + v + ' unités'
        regroup.hidden = t < 10 && v < 10
      }
      paint()
      area.append(sum, regroup)
      break
    }
    case 'line': {
      const line = node('div', '', 'axis')
      ;[
        start,
        ...(index ? ['', '', '', ''] : [...'ABCD']),
        start + step * 5,
      ].forEach((label, i) =>
        line.append(node('span', i === index && i ? '◆' : label)),
      )
      area.append(viewport(line, 'Droite graduée'))
      break
    }
    case 'rank': {
      const file = node('div', '', 'file')
      // Chaque ligne se lit depuis le même bord.
      for (let i = 0; i < size; i += 10) {
        const row = node('div')
        for (let j = 0; j < 10; j++) {
          const pos = reverse ? size - 10 - i + j : i + j
          row.append(node('span', pos === index ? '◆' : '○'))
        }
        file.append(row)
      }
      area.append(viewport(file, 'File'))
      break
    }
    case 'fractionBars': {
      const pair = node('div', '', 'stack fraction-pair')
      pair.append(band(d, a), band(e, b))
      area.append(viewport(pair, 'Bandes à comparer'))
      if (hint)
        area.append(
          action('Superposer les bandes', () => {
            pair.classList.toggle('overlay')
          }),
        )
      break
    }
    case 'rows': {
      const tray = node('div', '', 'tray')
      let swapped = false,
        visible = a
      function paint() {
        tray.replaceChildren()
        for (let i = 0; i < (swapped ? b : visible); i++)
          tray.append(node('div', '● '.repeat(swapped ? a : b)))
        tray.append(
          node('p', swapped ? b + ' × ' + a + ' = ' + a + ' × ' + b : ''),
        )
      }
      const controls = node('div', '', 'row')
      controls.append(
        action('Rebâtir', () => {
          swapped = false
          visible = 0
          paint()
        }),
        action('Ajouter une rangée', () => {
          if (visible < a) visible++
          paint()
        }),
        action('Tourner le plateau', () => {
          if (visible < a) throw Error('Ajoute encore des rangées.')
          swapped = !swapped
          paint()
        }),
      )
      paint()
      area.append(viewport(tray, 'Rangées'), controls)
      break
    }
    case 'story':
      if (hint) {
        const bar = node('div', '', 'parts')
        data.bars.forEach((v) => bar.append(node('span', v)))
        area.append(bar)
      }
      break
    case 'solid':
    case 'plane':
      shape(area, data, kind === 'solid')
      break
    case 'table':
    case 'bars':
      graph(area, kind, data)
      break
  }
}
