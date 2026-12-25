import { api } from '../api.js'
import { screen } from '../navigation.js'
import { action, submit } from '../components/controls.js'
import { grid } from '../renderers/grid.js'
import { time } from '../renderers/clock.js'
import { node, diagram, fraction } from '../renderers/diagram.js'
import { settings } from './settings.js'
import { applySettings } from '../accessibility/reading-guide.js'
const statuses = {
  unassessed: 'Non évalué',
  review: 'À retravailler',
  acquired: 'Acquis dans l’application',
  learning: 'En cours de consolidation',
}
const outcomes = {
  independent: 'Réussite autonome',
  assisted: 'Réussite aidée',
  review: 'À reprendre',
  audio_only: 'Lecture par la voix',
  pending: 'Observation en attente',
}
const aids = {
  none: 'Sans aide',
  hint: 'Indice',
  target_audio: 'Écoute du texte',
  both: 'Indice et écoute',
}
const states = {
  active: 'En cours',
  paused: 'En pause',
  completed: 'Terminée',
  abandoned: 'Interrompue',
}
const reasons = {
  unassessed: 'Proposer un premier défi.',
  advance: 'Trois réussites autonomes sur trois variantes.',
  support: 'Reprise au palier précédent.',
  review:
    'Deux résultats à revoir sur les trois dernières preuves. Reprendre cet objectif.',
  acquired:
    'Au moins quatre réussites autonomes sur cinq au palier 3, dont la dernière, sur plusieurs défis et trois variantes au moins.',
  learning: 'Poursuivre les exercices pour confirmer les acquis.',
  excluded: 'Écoute ou variante répétée, hors bilan.',
  late_level: 'Observation sur un ancien palier.',
}
const date = (t) =>
  new Date(t).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })
const duration = (ms) =>
  Math.floor(ms / 60000) + ' min ' + (Math.floor(ms / 1000) % 60) + ' s'
function panel(label) {
  const box = node('details', '', 'report')
  box.append(node('summary', label))
  return box
}
function field(name, title, value, options) {
  const label = node('label', title)
  const el = node(options ? 'select' : 'input')
  if (options) for (const [id, text] of options) el.add(new Option(text, id))
  else {
    el.type = 'text'
    el.placeholder = 'JJ/MM/AAAA'
    el.pattern = '[0-9]{2}/[0-9]{2}/[0-9]{4}'
    value = value?.split('-').reverse().join('/')
  }
  el.name = name
  el.value = value ?? ''
  label.append(el)
  return label
}
function timing(s) {
  return (
    (s.mode === 'fluency' ? 'Fluence' : 'Zen') +
    ' · ' +
    duration(s.activeMs) +
    (s.timing === 'partial'
      ? ' · Fluence partielle ' + duration(s.timedMs)
      : '')
  )
}
async function detail(id, title, back, focus) {
  const [s, attempts] = await Promise.all([
    api('sessions/' + id),
    api('attempts?sessionId=' + id),
  ])
  const area = screen(title, states[s.state] + ' · ' + timing(s), true)
  area.append(action('Retour au bilan', back))
  for (const q of s.items) {
    const result = outcomes[q.result ?? q.screen] ?? 'En cours'
    const box = panel('Question ' + q.position + ' · ' + result)
    box.open = q.itemId === focus
    box.append(
      node(
        'p',
        'Version ' + q.version + ' · Palier ' + q.level + ' · ' + aids[q.aid],
      ),
      node('strong', q.prompt),
    )
    const content = q.stimulus.text || q.stimulus.spoken
    if (content) box.append(node('p', content, 'passage'))
    const visual = node('div')
    diagram(visual, q)
    if (q.type === 'grid') grid(visual, q)
    if (q.type === 'time') time(visual, q)
    if (q.stimulus.kind === 'share') fraction(visual, q)
    visual.querySelectorAll('button,label,.row').forEach((x) => x.remove())
    if (q.type === 'time') visual.querySelector('output').remove()
    if (visual.childElementCount) box.append(visual)
    if (q.options)
      box.append(node('p', q.options.map((x) => x.label).join(' · ')))
    for (const attempt of attempts.items.filter((a) => a.itemId === q.itemId))
      box.append(
        node(
          'p',
          date(attempt.at) +
            ' · Essai ' +
            attempt.ordinal +
            ' · ' +
            (attempt.outcome === 'correct' ? 'Correct' : 'À reprendre'),
        ),
      )
    if (q.explanation) box.append(node('p', q.explanation))
    if (q.at)
      box.append(
        node(
          'p',
          date(q.at) +
            ' · ' +
            reasons[q.reason] +
            ' Palier ' +
            q.before +
            ' → ' +
            q.after,
        ),
      )
    if (q.rubric) box.append(node('p', 'Observation de ' + q.observerId))
    const names = {
      accuracy: 'Exactitude',
      punctuation: 'Ponctuation',
      expression: 'Expression',
      alignment: 'Pose',
      result: 'Résultat',
      intermediate: 'Étape',
      unit: 'Unité',
      verb: 'Verbe',
      nominal: 'Groupe nominal',
    }
    for (const [key, value] of Object.entries(q.rubric ?? q.criteria ?? {}))
      box.append(
        node('p', names[key] + ' · ' + (value ? 'Validé' : 'À retravailler')),
      )
    area.append(box)
  }
}
export async function dashboard(
  child,
  home,
  observations,
  filters = {},
  catalog,
) {
  applySettings()
  const profileId = child.id
  const query = new URLSearchParams({ profileId, ...filters })
  const data = await api('dashboard?' + query)
  catalog ??= data.skills
  const names = new Map(catalog.map((k) => [k.id, k.label]))
  const back = () => dashboard(child, home, observations, filters, catalog)
  const area = screen(
    'Bilan de ' + child.firstName,
    'Les dates filtrent les compteurs et le journal. Le statut et ses preuves couvrent tout l’historique.',
    true,
  )
  const tools = node('div', '', 'row')
  tools.append(
    action('Changer de carnet', home),
    action('Lectures à valider', () => observations(child)),
    action('Réglages et Fluence', () => settings(child, back)),
  )
  const form = node('form', '', 'filters')
  const domain = field('domain', 'Matière', filters.domain, [
    ['', 'Toutes'],
    ['math', 'Mathématiques'],
    ['fr', 'Français'],
  ])
  const goal = field('skillId', 'Objectif', '', [['', 'Tous']])
  function refresh() {
    const select = goal.querySelector('select')
    select.length = 1
    const subject = domain.querySelector('select').value
    for (const x of catalog.filter((x) => !subject || x.domain === subject))
      select.add(new Option(x.label, x.id))
  }
  refresh()
  goal.querySelector('select').value = filters.skillId ?? ''
  domain.onchange = refresh
  form.append(
    domain,
    goal,
    field('from', 'Du (inclus)', filters.from),
    field('to', 'Au (exclu)', filters.to),
  )
  submit(form, (values) => {
    for (const k of ['from', 'to'])
      values[k] = values[k].split('/').reverse().join('-')
    return dashboard(
      child,
      home,
      observations,
      Object.fromEntries(Object.entries(values).filter(([, v]) => v)),
      catalog,
    )
  }).textContent = 'Filtrer'
  form.append(
    action('Effacer les filtres', () =>
      dashboard(child, home, observations, {}, catalog),
    ),
  )
  area.append(tools, form, node('h2', 'Journal des séances'))
  if (!data.sessions.length)
    area.append(node('p', 'Aucune séance sur cette période.'))
  for (const s of data.sessions)
    area.append(
      action(
        date(s.startedAt) +
          ' · ' +
          names.get(s.skillId) +
          ' · ' +
          states[s.state] +
          ' · ' +
          timing(s),
        () => detail(s.id, names.get(s.skillId), back),
      ),
    )
  if (data.nextCursor)
    area.append(
      action('Séances suivantes', () =>
        dashboard(
          child,
          home,
          observations,
          { ...filters, cursor: data.nextCursor },
          catalog,
        ),
      ),
    )
  if (filters.cursor)
    area.append(
      action('Première page', () => {
        const { cursor, ...rest } = filters
        return dashboard(child, home, observations, rest, catalog)
      }),
    )
  area.append(node('h2', 'Objectifs'))
  const untouched = panel('Objectifs non évalués')
  let hidden = 0
  for (const k of data.skills) {
    const box = panel(k.label + ' · ' + statuses[k.status])
    box.open = data.skills.length === 1
    const c = k.counts
    box.append(
      node('p', 'Palier ' + k.level + (k.date ? ' · ' + date(k.date) : '')),
      node('p', reasons[k.reason]),
      node(
        'p',
        'Période · ' +
          c.independent +
          ' autonomes · ' +
          c.assisted +
          ' aidées · ' +
          c.review +
          ' à revoir · ' +
          c.pending +
          ' en attente',
      ),
    )
    if (k.limitedVariants)
      box.append(
        node(
          'p',
          'Variantes insuffisantes dans un défi. Les répétitions ne comptent pas deux fois.',
        ),
      )
    for (const p of k.proofs)
      box.append(
        action(
          date(p.at) + ' · ' + outcomes[p.result] + ' · ' + aids[p.aid],
          () => detail(p.sessionId, k.label, back, p.id),
        ),
      )
    if (k.status === 'unassessed' && !c.pending && data.skills.length > 1) {
      untouched.append(box)
      hidden++
    } else area.append(box)
  }
  if (hidden) {
    untouched.querySelector('summary').textContent += ' (' + hidden + ')'
    area.append(untouched)
  }
}
