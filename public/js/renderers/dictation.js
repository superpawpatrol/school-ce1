import { action } from '../components/controls.js'
import { localVoice, speak } from '../accessibility/speech.js'
import { input, accents } from './input.js'
import { node } from './diagram.js'

// Le stimulus sonore ne doit jamais être copié dans le DOM.
export function dictation(area, item) {
  const listen = action('Écouter la dictée', () => speak(item.stimulus.spoken))
  area.append(listen)
  if (!localVoice())
    area.append(
      node(
        'p',
        'Si la voix manque, fais une pause et demande à un adulte de l’installer.',
      ),
    )
  const read = input(area, item)
  accents(area)
  return () => {
    if (!localVoice())
      throw Error(
        'La voix française locale manque. Fais une pause et demande de l’aide.',
      )
    return read()
  }
}
