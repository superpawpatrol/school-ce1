import { action } from './controls.js'
import { speak } from '../accessibility/speech.js'
export function feedback(area, text) {
  const box = document.createElement('div')
  box.className = 'hint prompt'
  const p = document.createElement('p')
  p.textContent = text
  box.append(
    action('Écouter l’indice', () => speak(text)),
    p,
  )
  area.append(box)
}
export function praise(result) {
  return result === 'review'
    ? 'Tu as essayé, bravo !'
    : result === 'assisted'
      ? 'Bien joué avec l’indice !'
      : 'Bravo, tu as trouvé !'
}
