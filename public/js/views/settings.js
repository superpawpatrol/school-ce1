import { api } from '../api.js'
import { screen } from '../navigation.js'
import { state, message } from '../state.js'
import { action, submit } from '../components/controls.js'
import { applySettings } from '../accessibility/reading-guide.js'

function choice(name, label, options, value) {
  const field = document.createElement('label')
  field.textContent = label
  const select = document.createElement('select')
  select.name = name
  const values = new Set([...options, value])
  for (const v of values)
    select.add(new Option(String(v).replace('.', ','), v, false, v === value))
  field.append(select)
  return field
}
function toggle(name, label, checked) {
  const field = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.name = name
  input.checked = checked
  field.append(input, label)
  return field
}
export async function settings(child, home) {
  const data = await api('settings?profileId=' + child.id)
  const adult = state.role !== 'child'
  const area = screen(
    adult ? 'Réglages de ' + child.firstName : 'Mes réglages',
    'Choisis ce qui te convient, puis enregistre tes réglages.',
    true,
  )
  const form = document.createElement('form')
  const pair = document.createElement('div')
  pair.className = 'pair'
  pair.append(
    choice('font', 'Police', ['Lexend', 'Atkinson Hyperlegible'], data.font),
    choice('fontPx', 'Taille du texte', [18, 20, 22, 24, 28, 32], data.fontPx),
  )
  const spacing = pair.cloneNode(false)
  spacing.append(
    choice('lineHeight', 'Interligne', [1.5, 1.6, 1.8, 2], data.lineHeight),
    choice(
      'spacingEm',
      'Espace entre les lettres',
      [0.03, 0.05, 0.08, 0.12],
      data.spacingEm,
    ),
  )
  form.append(
    pair,
    spacing,
    choice(
      'speechRate',
      'Vitesse de lecture',
      [0.5, 0.75, 1, 1.25, 1.5],
      data.speechRate,
    ),
    toggle('lineGuide', 'Surligner la ligne', data.lineGuide),
    toggle('reducedMotion', 'Réduire les mouvements', data.reducedMotion),
  )
  if (adult)
    form.append(
      toggle(
        'fluencyAllowed',
        'Autoriser la Fluence pour le calcul (Zen par défaut)',
        data.fluencyAllowed,
      ),
    )
  function changes() {
    const values = Object.fromEntries(new FormData(form))
    for (const key of ['fontPx', 'spacingEm', 'lineHeight', 'speechRate'])
      values[key] = Number(values[key])
    for (const input of form.querySelectorAll('input'))
      values[input.name] = input.checked
    return values
  }
  form.onchange = () => applySettings(changes())
  submit(form, async () => {
    await api('settings', 'PATCH', {
      profileId: child.id,
      revision: data.revision,
      ...changes(),
    })
    await home()
    message('Tes réglages sont enregistrés !')
  }).textContent = 'Enregistrer'
  form.append(action('Retour sans enregistrer', home))
  area.append(form)
}
