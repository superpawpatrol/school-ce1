import { action } from '../components/controls.js'
import { state } from '../state.js'
export function applySettings(data) {
  const style = document.documentElement.style
  style.setProperty(
    '--font',
    data?.font === 'Atkinson Hyperlegible' ? 'Atkinson' : 'Lexend',
  )
  style.setProperty('--size', (data?.fontPx ?? 20) + 'px')
  style.setProperty('--leading', data?.lineHeight ?? 1.6)
  style.setProperty('--spacing', (data?.spacingEm ?? 0.05) + 'em')
  document.body.classList.toggle('guide', !!data?.lineGuide)
  document.body.classList.toggle('quiet', data?.reducedMotion ?? true)
  state.rate = data?.speechRate ?? 1
}
export function guide(controls, passage, play, itemId) {
  const parts = passage.textContent.split(/(?<=[.!?])\s+/u)
  const spans = parts.map((text) => {
    const el = document.createElement('span')
    el.textContent = text + ' '
    return el
  })
  passage.replaceChildren(...spans)
  // Une seule position de lecture, sans copie du passage ni de la voix.
  const key = 'reading-position'
  const saved = sessionStorage.getItem(key)?.split(':')
  let index =
    saved?.[0] === itemId && parts[Number(saved[1])] ? Number(saved[1]) : 0
  const toggle = action('Guider ma lecture', () => {
    group.hidden = !group.hidden
    paint()
  })
  const group = document.createElement('div')
  group.className = 'row'
  group.hidden = saved?.[0] !== itemId
  function paint() {
    if (group.hidden) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, itemId + ':' + index)
    spans.forEach((s, i) =>
      s.classList.toggle('reading-focus', i === index && !group.hidden),
    )
    toggle.setAttribute('aria-pressed', String(!group.hidden))
    toggle.textContent = group.hidden ? 'Guider ma lecture' : 'Fermer le guide'
  }
  if (parts.length > 1)
    group.append(
      action('Précédente', () => {
        index = Math.max(index - 1, 0)
        paint()
      }),
    )
  group.append(action('Écouter la phrase', () => play(parts[index])))
  if (parts.length > 1)
    group.append(
      action('Suivante', () => {
        index = Math.min(index + 1, parts.length - 1)
        paint()
      }),
    )
  paint()
  controls.append(toggle)
  controls.after(group)
}
