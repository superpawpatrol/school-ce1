import { action } from '../components/controls.js'
import { message } from '../state.js'
export function sorting(area, item) {
  const source = document.createElement('div'),
    target = document.createElement('div')
  source.className = target.className = 'row train'
  const options = item.interaction.options
  let selected = null
  const placed = options.map(() => null)
  const tokens = options.map((o, i) => {
    const b = action(o.label, () => {
      selected = o
      refresh()
      message('Choisis maintenant une place.')
    })
    b.setAttribute('aria-label', 'Carte ' + (i + 1) + ' : ' + o.label)
    source.append(b)
    return b
  })
  const slots = options.map((_, i) => {
    const slot = action('', () => {
      if (placed[i]) placed[i] = null
      else if (selected) {
        placed[i] = selected
        selected = null
      } else {
        message(
          item.domain === 'fr'
            ? 'Choisis d’abord un mot.'
            : 'Choisis d’abord un nombre.',
        )
        return
      }
      refresh()
    })
    target.append(slot)
    return slot
  })
  function refresh() {
    tokens.forEach((b, i) => {
      b.setAttribute('aria-disabled', String(placed.includes(options[i])))
      b.setAttribute('aria-pressed', selected === options[i])
      slots[i].textContent = placed[i]?.label ?? 'Place ' + (i + 1)
      slots[i].setAttribute(
        'aria-label',
        'Place ' +
          (i + 1) +
          (placed[i] ? ' : ' + placed[i].label + ', retirer' : ' libre'),
      )
    })
  }
  refresh()
  area.append(
    source,
    target,
    action('Recommencer le rangement', () => {
      selected = null
      placed.fill(null)
      refresh()
      tokens[0].focus()
    }),
  )
  return () => {
    if (placed.includes(null)) {
      slots[placed.indexOf(null)].focus()
      throw Error(
        item.domain === 'fr'
          ? 'Place tous les mots avant de vérifier.'
          : 'Place tous les nombres avant de vérifier.',
      )
    }
    return { order: placed.map((o) => o.id) }
  }
}
export function money(area, { stimulus: { kind } }) {
  if (kind === 'price') {
    const label = document.createElement('label'),
      field = document.createElement('input')
    label.textContent = 'Prix en euros'
    field.inputMode = 'decimal'
    field.maxLength = 6
    label.append(field)
    area.append(label)
    return () => {
      const parts = /^(\d{1,3}),(\d{2})$/.exec(field.value.trim())
      if (!parts) throw Error('Écris les euros, une virgule et deux chiffres.')
      return { cents: Number(parts[1]) * 100 + Number(parts[2]) }
    }
  }
  const amounts = [],
    total = document.createElement('output'),
    tray = document.createElement('div')
  tray.className = 'row train'
  const sum = () => amounts.reduce((a, b) => a + b, 0)
  function paint() {
    total.textContent =
      'Ta somme : ' +
      Math.floor(sum() / 100) +
      ',' +
      String(sum() % 100).padStart(2, '0') +
      ' €'
  }
  for (const n of [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1])
    tray.append(
      action(n >= 100 ? n / 100 + ' €' : n + ' c', () => {
        amounts.push(n)
        paint()
      }),
    )
  area.append(
    total,
    tray,
    action('Retirer le dernier ajout', () => {
      amounts.pop()
      paint()
    }),
  )
  paint()
  return () => {
    if (!amounts.length) throw Error('Choisis une pièce ou un billet.')
    return { cents: sum() }
  }
}
