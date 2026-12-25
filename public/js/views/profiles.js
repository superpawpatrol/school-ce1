import { dashboard } from './dashboard.js'
import { playMenu } from './challenge.js'
import { screen } from '../navigation.js'
import { state, message } from '../state.js'
import { api } from '../api.js'
import { action, submit } from '../components/controls.js'
import { settings } from './settings.js'
import { applySettings } from '../accessibility/reading-guide.js'

export function login() {
  applySettings()
  const area = screen(
    'Espace adulte',
    'Connectez-vous pour ouvrir le carnet de votre enfant.',
  )
  area.innerHTML =
    '<form novalidate><label>Identifiant adulte<input name="adultId" maxlength="48" autocomplete="username"></label><label>Code secret<input name="code" type="password" maxlength="12" inputmode="numeric" autocomplete="current-password"></label></form>'
  submit(area.querySelector('form'), async (body) => {
    const data = await api('profiles/login', 'POST', body)
    state.role = data.role
    await home()
  }).textContent = 'Se connecter'
}
export async function home() {
  if (!state.role) return login()
  const current = document.querySelector('#panel .stack')
  const obsolete = () => current !== document.querySelector('#panel .stack')
  const { items } = await api('profiles')
  if (obsolete()) return
  if (state.role === 'child') {
    state.child = items[0]
    const data = await api('settings?profileId=' + state.child.id)
    if (obsolete()) return
    applySettings(data)
    const area = screen(
      'Bonjour ' + state.child.firstName + ' !',
      'Choisis ton monde. Tu peux avancer à ton rythme.',
      true,
    )
    await playMenu(area, home, data)
    area.append(action('Mes réglages', () => settings(state.child, home)))
    return
  }
  applySettings()
  const area = screen(
    'Les carnets',
    items.length
      ? 'Choisissez un carnet ou ajustez ses réglages.'
      : 'Créez un premier carnet pour commencer.',
    true,
  )
  const form = document.createElement('form')
  form.innerHTML =
    '<label>Prénom de l’enfant<input name="firstName" maxlength="60" autocomplete="off"></label>'
  submit(form, async ({ firstName }) => {
    await api('profiles', 'POST', { firstName })
    await home()
    message('Le carnet est prêt !')
  }).textContent = 'Créer un carnet'
  for (const [i, child] of items.entries()) {
    const row = document.createElement('div')
    row.className = 'row'
    const name =
      child.firstName +
      (items.filter((c) => c.firstName === child.firstName).length > 1
        ? ' · ' + (i + 1)
        : '')
    row.append(
      action('Ouvrir ' + name, async () => {
        await api('profiles/' + child.id + '/select', 'POST')
        state.role = 'child'
        await home()
      }),
      action('Bilan de ' + name, () => dashboard(child, home, observations)),
      action('Lectures de ' + name, () => observations(child)),
      action('Réglages de ' + name, () => settings(child, home)),
    )
    area.append(row)
  }
  area.append(form)
}
async function observations(profile) {
  const { items } = await api('sessions?state=pending&profileId=' + profile.id)
  const area = screen(
    'Lectures de ' + profile.firstName,
    items.length
      ? 'Sélectionnez une lecture observée.'
      : 'Aucune lecture en attente après un défi terminé.',
  )
  for (const item of items)
    area.append(
      action(
        new Date(item.endedAt).toLocaleDateString('fr-FR') +
          ' · ' +
          item.passage,
        () => rubric(profile, item),
      ),
    )
  area.append(action('Retour', home))
}
function rubric(profile, item) {
  const area = screen('Lecture à voix haute', item.passage)
  const form = document.createElement('form')
  for (const [name, title] of [
    ['accuracy', 'Mots lus avec exactitude'],
    ['punctuation', 'Ponctuation respectée'],
    ['expression', 'Lecture expressive'],
  ]) {
    const label = document.createElement('label')
    label.textContent = title
    const select = document.createElement('select')
    select.name = name
    select.required = true
    select.append(
      new Option('Choisir', ''),
      new Option('Oui', 'yes'),
      new Option('À retravailler', 'no'),
    )
    label.append(select)
    form.append(label)
  }
  submit(form, async (values) => {
    const rubric = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, v === 'yes']),
    )
    await api('attempts/observations', 'POST', {
      revision: item.revision,
      itemId: item.itemId,
      rubric,
    })
    await observations(profile)
    message('Observation enregistrée.')
  }).textContent = 'Enregistrer la grille'
  area.append(
    form,
    action('Retour', () => observations(profile)),
  )
}
