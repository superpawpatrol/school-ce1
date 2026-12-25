import { action } from '../components/controls.js'
import { node } from './diagram.js'
import { guide } from '../accessibility/reading-guide.js'
import { speak, localVoice } from '../accessibility/speech.js'
import { screen } from '../navigation.js'

export function frenchMenu(items, home, choose) {
  function list(title, filter, back) {
    const area = screen(title, 'Choisis ton défi.')
    for (const item of items.filter(filter))
      area.append(action(item.label, () => choose(item)))
    area.append(action('Retour', back))
  }
  function verbs() {
    const area = screen('Conjugaison', 'Choisis une famille de verbes.')
    for (const [name, id] of [
      ['Être', 'etre'],
      ['Avoir', 'avoir'],
      ['Premier groupe', 'er'],
    ]) {
      area.append(
        action(name, () =>
          list(name, (x) => x.skillId.startsWith('verbs.' + id + '.'), verbs),
        ),
      )
    }
    const parts = items.find((x) => x.skillId === 'verbs.parts')
    if (parts) area.append(action(parts.label, () => choose(parts)))
    area.append(action('Retour', topics))
  }
  function topics() {
    const area = screen('Français', 'Choisis un thème.')
    for (const [name, lo, hi] of [
      ['Lecture', 1, 3],
      ['Orthographe', 4, 6],
      ['Grammaire', 7, 10],
      ['Conjugaison', 11, 11],
      ['Vocabulaire', 12, 13],
    ]) {
      const belongs = (x) =>
        Number(x.story.slice(1)) >= lo && Number(x.story.slice(1)) <= hi
      if (items.some(belongs))
        area.append(
          action(name, lo === 11 ? verbs : () => list(name, belongs, topics)),
        )
    }
    area.append(action('Mon carnet', home))
  }
  return topics
}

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
    guide(controls, passage, play, item.itemId)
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
