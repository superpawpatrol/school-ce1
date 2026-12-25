import { action } from '../components/controls.js'
// Chaque option reste un bouton natif. Aucun verdict avant validation.
export function choice(area, item) {
  const multi = item.type === 'multiChoice'
  const selected = new Set()
  const group = document.createElement('div')
  group.className = 'row choices'
  const buttons = item.interaction.options.map((o, i) => {
    const b = action(o.label, () => {
      if (!multi) selected.clear()
      if (multi && selected.has(o.id)) selected.delete(o.id)
      else selected.add(o.id)
      for (const option of buttons)
        option.setAttribute('aria-pressed', selected.has(option.value))
    })
    b.value = o.id
    b.setAttribute('aria-pressed', 'false')
    if (o.spoken) {
      b.setAttribute('aria-label', o.spoken)
      b.classList.add('sign')
    }
    const symbol = document.createElement('span')
    symbol.setAttribute('aria-hidden', 'true')
    symbol.className = 'marker'
    // Les schémas illustrent les trois relations sans donner la solution.
    if (item.stimulus.kind === 'comparison') {
      const [a, count] = [
        [1, 2],
        [2, 2],
        [2, 1],
      ][i]
      symbol.className += ' comparison'
      symbol.textContent =
        '●'.repeat(a) + '  ' + o.label + '  ' + '●'.repeat(count)
      b.textContent = ''
    } else symbol.textContent = ['●', '▲', '◆'][i % 3]
    if (item.domain !== 'fr') b.prepend(symbol)
    if (item.story === 'F01')
      b.setAttribute('aria-label', 'Lettres ' + [...o.label].join(', '))
    group.append(b)
    return b
  })
  area.append(group)
  return () => {
    if (!selected.size || (multi && selected.size !== 2)) {
      buttons[0].focus()
      throw Error(
        multi
          ? 'Choisis deux réponses.'
          : 'Choisis une réponse pour continuer.',
      )
    }
    return multi ? { choices: [...selected] } : { choice: [...selected][0] }
  }
}
