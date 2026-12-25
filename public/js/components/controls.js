import { speak } from '../accessibility/speech.js'
import { message } from '../state.js'
export function action(label, fn, primary = false) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = label
  if (primary) el.className = 'primary'
  el.onclick = () => run(fn, el)
  return el
}
export async function run(fn, el) {
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return
  el.disabled = true
  message()
  try {
    await fn()
  } catch (err) {
    message(err.message)
  } finally {
    el.disabled = false
  }
}
export function submit(form, callback) {
  const button = document.createElement('button')
  button.className = 'primary'
  form.append(button)
  form.onsubmit = (event) => {
    event.preventDefault()
    run(() => callback(Object.fromEntries(new FormData(form))), button)
  }
  return button
}
export function promptAudio() {
  const button = action('', () =>
    speak(
      document.querySelector('#title').textContent +
        '. ' +
        document.querySelector('#instruction').textContent +
        ' ' +
        Array.from(
          document.querySelectorAll('#panel label:not([hidden])'),
          (label) => label.firstChild.textContent || label.textContent,
        ).join('. '),
    ),
  )
  button.className = 'audio'
  button.setAttribute('aria-label', 'Écouter la consigne')
  button.innerHTML =
    '<svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>'
  return button
}
