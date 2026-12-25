import { state, message, reset } from './state.js'
import { home, login } from './views/profiles.js'
import { setupSpeech } from './accessibility/speech.js'
import { api } from './api.js'
import { screen } from './navigation.js'
setupSpeech()
state.role = sessionStorage.getItem('role')
const lock = document.querySelector('#lock')
lock.onclick = async () => {
  // Retirer immédiatement la vue privée et invalider ses chargements en cours.
  screen('Verrouillage', 'Un instant, ton carnet se ferme.')
  lock.disabled = true
  try {
    await api('profiles/logout', 'POST')
  } catch {
    message('Connexion interrompue. Réessaie de verrouiller le carnet.')
    return
  } finally {
    lock.disabled = false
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
