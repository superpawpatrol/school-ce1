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
        message('Choisis d’abord un nombre.')
        return
      }
      refresh()
    })
    target.append(slot)
    return slot
  })
  function refresh() {
    tokens.forEach((b, i) => {
      b.disabled = placed.includes(options[i])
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
      throw Error('Place tous les nombres avant de vérifier.')
    }
    return { order: placed.map((o) => o.id) }
  }
}
