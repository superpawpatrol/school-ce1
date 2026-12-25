import { state, message, reset } from './state.js'
import { home, login } from './views/profiles.js'
import { setupSpeech } from './accessibility/speech.js'
import { api } from './api.js'
setupSpeech()
state.role = sessionStorage.getItem('role')
document.querySelector('#lock').onclick = async () => {
  try {
    await api('profiles/logout', 'POST')
  } catch {
    message('Connexion interrompue. Réessaie de verrouiller le carnet.')
    return
  }
  reset()
  login()
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
home().catch((error) => {
  login()
  message(error.message)
})
