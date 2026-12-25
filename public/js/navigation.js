import { focusTitle } from './accessibility/focus.js'
import { silence } from './accessibility/speech.js'
import { promptAudio } from './components/controls.js'
import { message, state } from './state.js'
let cleanup
export function onLeave(fn) {
  cleanup = fn
}
export function screen(title, instruction, wide = false) {
  cleanup?.()
  cleanup = null
  message()
  silence()
  document.querySelector('#lock').hidden = !state.role
  document.body.classList.toggle('wide', wide)
  const panel = document.querySelector('#panel')
  panel.innerHTML =
    '<h1 id="title"></h1><div class="prompt"><p id="instruction"></p></div><div class="stack"></div>'
  panel.querySelector('h1').textContent = title
  panel.querySelector('p').textContent = instruction
  panel.querySelector('.prompt').prepend(promptAudio())
  focusTitle()
  return panel.querySelector('.stack')
}
