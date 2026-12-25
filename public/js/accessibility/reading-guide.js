import { action } from '../components/controls.js'
import { state } from '../state.js'
export function applySettings(data) {
  const style = document.documentElement.style
  style.setProperty(
    '--font',
    data?.font === 'Atkinson Hyperlegible'
      ? 'Atkinson, Lexend'
      : 'Lexend, Atkinson',
  )
  style.setProperty('--size', (data?.fontPx ?? 20) + 'px')
  style.setProperty('--leading', data?.lineHeight ?? 1.6)
  style.setProperty('--spacing', (data?.spacingEm ?? 0.05) + 'em')
  document.body.classList.toggle('guide', !!data?.lineGuide)
  document.body.classList.toggle('quiet', data?.reducedMotion ?? true)
  state.rate = data?.speechRate ?? 1
}
// Les positions sont des indices dans le texte original. Les mesures de lignes
// sont recalculées dans la police réellement chargée, sans modifier les mots.
export function guide(controls, passage, play, itemId) {
  const text = passage.textContent
  const parts = text.split(/(?<=[.!?])(?=\s)/u)
  let start = 0
  const sentences = parts.map((part) => {
    const span = document.createElement('span')
    span.textContent = part
    const sentence = { span, start, end: start + part.length }
    start = sentence.end
    return sentence
  })
  passage.replaceChildren(...sentences.map((s) => s.span))
  const key = 'reading-position'
  const saved = sessionStorage.getItem(key)?.split(':')
  let anchor = saved?.[0] === itemId ? Number(saved[1]) : 0
  if (!Number.isInteger(anchor) || anchor < 0 || anchor >= text.length)
    anchor = 0
  const group = document.createElement('div')
  group.className = 'row'
  group.hidden =
    saved?.[0] === itemId
      ? saved[2] === 'off'
      : !document.body.classList.contains('guide')
  const toggle = action('Guider ma lecture', () => {
    group.hidden = !group.hidden
    paint()
  })
  const position = document.createElement('span')
  position.setAttribute('role', 'status')
  const lines = []
  let current = 0
  function measure() {
    lines.length = 0
    const range = document.createRange()
    const box = passage.getBoundingClientRect()
    const scale = box.height / passage.offsetHeight
    const leading = parseFloat(getComputedStyle(passage).lineHeight)
    for (const { span, start } of sentences) {
      const node = span.firstChild
      for (const match of node.data.matchAll(/\S/gu)) {
        range.setStart(node, match.index)
        range.setEnd(node, match.index + match[0].length)
        const rect = range.getBoundingClientRect()
        const top = (rect.top + rect.height / 2 - box.top) / scale - leading / 2
        if (!lines.length || top - lines.at(-1).top > leading / 2)
          lines.push({ top, offset: start + match.index })
      }
    }
  }
  function paint() {
    sessionStorage.setItem(
      key,
      [itemId, anchor, group.hidden ? 'off' : 'on'].join(':'),
    )
    toggle.setAttribute('aria-pressed', String(!group.hidden))
    toggle.textContent = group.hidden ? 'Guider ma lecture' : 'Fermer le guide'
    passage.classList.toggle('guided-lines', !group.hidden)
    for (const s of sentences)
      s.span.classList.toggle(
        'reading-focus',
        !group.hidden && anchor >= s.start && anchor < s.end,
      )
    if (group.hidden || !passage.isConnected) return
    measure()
    if (!lines.length) return
    current = Math.max(
      0,
      lines.findLastIndex((line) => line.offset <= anchor),
    )
    passage.style.setProperty('--line-top', lines[current].top + 'px')
    const label = 'Ligne ' + (current + 1) + ' sur ' + lines.length
    if (position.textContent !== label) position.textContent = label
    previous.setAttribute('aria-disabled', String(current === 0))
    next.setAttribute('aria-disabled', String(current === lines.length - 1))
  }
  function move(delta) {
    const line = lines[current + delta]
    if (line) {
      anchor = line.offset
      paint()
    }
  }
  const previous = action('Ligne précédente', () => move(-1))
  const next = action('Ligne suivante', () => move(1))
  group.append(previous, position, next)
  function changeSentence(delta) {
    const i = sentences.findIndex((s) => anchor < s.end)
    const s = sentences[i + delta]
    if (s) {
      anchor = s.start + parts[i + delta].search(/\S/)
      paint()
    }
  }
  if (parts.length > 1)
    group.append(action('Phrase précédente', () => changeSentence(-1)))
  group.append(
    action('Écouter la phrase', () =>
      play(parts[sentences.findIndex((s) => anchor < s.end)].trim()),
    ),
  )
  if (parts.length > 1)
    group.append(action('Phrase suivante', () => changeSentence(1)))
  controls.append(toggle)
  controls.after(group)
  paint()
  const observer = new ResizeObserver(paint)
  observer.observe(passage)
  document.fonts.addEventListener('loadingdone', paint)
  return () => {
    observer.disconnect()
    document.fonts.removeEventListener('loadingdone', paint)
  }
}
