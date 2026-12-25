import { action } from '../components/controls.js'
import { node } from './diagram.js'
import { guide } from '../accessibility/reading-guide.js'
import { speak, localVoice } from '../accessibility/speech.js'

export function reading(area, item, mark) {
  const { text } = item.stimulus
  const passage = node('p', text, 'passage')
  area.append(passage)
  async function play(fragment) {
    if (!localVoice()) return speak(fragment)
    if (
      ['F01', 'F02', 'F03'].includes(item.story) &&
      !['target_audio', 'both'].includes(item.aid)
    ) {
      if (!(await mark())) return
      item.aid = item.aid === 'hint' ? 'both' : 'target_audio'
    }
    if (passage.isConnected) speak(fragment)
  }
  const controls = node('div', '', 'row')
  controls.append(action('Écouter le texte', () => play(text)))
  area.append(controls)
  if (['F02', 'F03'].includes(item.story))
    return guide(controls, passage, play, item.itemId)
}
export function proof(area, item) {
  const p = node('p', '', 'passage')
  const text = item.stimulus.text
  // La correction déjà rendue publique cite le nom repris par le pronom.
  const name = item.explanation.match(/« ([^»]+) »/)?.[1]
  const i = name
    ? text.toLocaleLowerCase('fr').indexOf(name.toLocaleLowerCase('fr'))
    : -1
  if (i < 0) p.textContent = text
  else
    p.append(
      text.slice(0, i),
      node('span', text.slice(i, i + name.length), 'reading-focus'),
      text.slice(i + name.length),
    )
  area.append(
    p,
    action('Réécouter le texte', () => speak(text)),
  )
}
