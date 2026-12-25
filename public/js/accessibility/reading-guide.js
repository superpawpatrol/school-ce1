import { state } from '../state.js'
export function applySettings(data) {
  const style = document.documentElement.style
  style.setProperty(
    '--font',
    data?.font === 'Atkinson Hyperlegible' ? 'Atkinson' : 'Lexend',
  )
  style.setProperty('--size', (data?.fontPx ?? 20) + 'px')
  style.setProperty('--leading', data?.lineHeight ?? 1.6)
  style.setProperty('--spacing', (data?.spacingEm ?? 0.05) + 'em')
  document.body.classList.toggle('guide', !!data?.lineGuide)
  document.body.classList.toggle('quiet', data?.reducedMotion ?? true)
  state.rate = data?.speechRate ?? 1
}
