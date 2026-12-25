export const state = { role: null, child: null, rate: 1 }
export function message(text = '') {
  document.querySelector('#message').textContent = text
}
export function reset() {
  sessionStorage.removeItem('csrf')
  sessionStorage.removeItem('role')
  Object.assign(state, { child: null, role: null, rate: 1 })
}
