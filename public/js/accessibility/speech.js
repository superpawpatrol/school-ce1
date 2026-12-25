import { state } from '../state.js'
const engine = window.speechSynthesis
const status = document.querySelector('#voice')
const listen = document.querySelector('#listen')
const stop = document.querySelector('#stop')
let current
export function silence() {
  current = null
  engine?.cancel()
  stop.hidden = true
  listen.setAttribute('aria-pressed', 'false')
  status.textContent = ''
}
export function localVoice() {
  if (!window.SpeechSynthesisUtterance) return undefined
  return engine
    ?.getVoices()
    .find(
      (v) =>
        v.localService && v.lang.replace('_', '-').toLowerCase() === 'fr-fr',
    )
}
export function watchLocalVoice(refresh) {
  const update = () => refresh(Boolean(localVoice()))
  engine?.addEventListener?.('voiceschanged', update)
  return () => engine?.removeEventListener?.('voiceschanged', update)
}
export function speak(text) {
  silence()
  const voice = localVoice()
  if (!voice || !window.SpeechSynthesisUtterance) {
    status.textContent =
      'La voix française locale manque. Demande à un adulte de l’installer. Tu peux continuer à lire.'
    return
  }
  const speech = new window.SpeechSynthesisUtterance(text)
  speech.lang = 'fr-FR'
  speech.voice = voice
  speech.rate = state.rate
  current = speech
  stop.hidden = false
  speech.onend = speech.onerror = (event) => {
    if (current !== speech) return
    stop.hidden = true
    current = null
    if (event.type === 'error')
      status.textContent =
        'La lecture est indisponible. Tu peux continuer à lire.'
  }
  engine.speak(speech)
}
// Le prochain clic ou appui clavier écoute le libellé, sans soumettre le formulaire.
export function setupSpeech() {
  stop.onclick = silence
  listen.onclick = () => {
    const active = listen.getAttribute('aria-pressed') === 'true'
    silence()
    if (!active) {
      speak(
        'Écouter un bouton. Choisis un bouton pour entendre son nom. Pour arrêter la lecture, utilise le bouton Arrêter la lecture.',
      )
      listen.setAttribute('aria-pressed', 'true')
      status.textContent =
        'Choisis le bouton à écouter. Son action sera suspendue.'
    }
  }
  document.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest('button')
      if (
        button &&
        button !== listen &&
        button !== stop &&
        listen.getAttribute('aria-pressed') === 'true'
      ) {
        event.preventDefault()
        event.stopImmediatePropagation()
        speak(button.getAttribute('aria-label') || button.innerText)
      }
    },
    true,
  )
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') silence()
  })
}
