import { action } from '../components/controls.js'
import { screen } from '../navigation.js'
import { image } from '../components/avatar.js'
import { node } from '../renderers/diagram.js'
export function world(domain, items, choose, home, resume) {
  const title = domain === 'math' ? 'Mathématiques' : 'Français'
  const playing = items.findIndex((i) => i.inProgress)
  const current =
    playing >= 0
      ? playing
      : items.findIndex(
          (i) =>
            i.unlocked &&
            !i.completed &&
            // Une dictée reportée reste accessible sans ramener la carte en arrière.
            !(
              i.story === 'F04' &&
              items.some((x) => x.story === 'F05' && x.completed)
            ),
        )
  function show(first) {
    const area = screen(
      title,
      'Choisis une mission ouverte ou rejoue un défi terminé.',
      true,
    )
    const path = node('div', '', 'missions')
    for (const [i, mission] of items.slice(first, first + 4).entries()) {
      const status = !mission.available
        ? 'Indisponible'
        : mission.inProgress
          ? '▶ En cours'
          : mission.completed
            ? '✓ Terminée · Réviser'
            : mission.unlocked
              ? '◆ Ouverte'
              : '○ À débloquer'
      const btn = action('', () =>
        mission.inProgress ? resume() : choose(mission),
      )
      btn.setAttribute(
        'aria-disabled',
        String(!mission.available || !mission.unlocked),
      )
      btn.append(
        node('span', first + i + 1, 'number'),
        node('span', mission.label),
        node('span', status + ' · Palier ' + mission.level),
      )
      path.append(btn)
    }
    const nav = node('div', '', 'row')
    if (first > 0) nav.append(action('Précédentes', () => show(first - 4)))
    if (first + 4 < items.length)
      nav.append(action('Suivantes', () => show(first + 4)))
    area.append(path, nav, action('Mon carnet', home))
  }
  const btn = action('', () => show(4 * Math.floor(Math.max(current, 0) / 4)))
  btn.className = 'world'
  btn.append(
    image('worlds/' + domain),
    node('strong', title),
    node(
      'span',
      items.filter((i) => i.completed).length +
        ' sur ' +
        items.length +
        ' terminées',
    ),
  )
  return btn
}
