import { reading, frenchMenu, proof } from '../renderers/reading.js'
import { dictation } from '../renderers/dictation.js'
import { accents } from '../renderers/input.js'
import { diagram, fraction } from '../renderers/diagram.js'
import { grid } from '../renderers/grid.js'
import { time } from '../renderers/clock.js'
import { money } from '../renderers/sorting.js'
import { columns, steps } from '../renderers/input.js'
import { api } from '../api.js'
import { screen, onLeave } from '../navigation.js'
import { state, message } from '../state.js'
import { action, submit } from '../components/controls.js'
import { progress } from '../components/progress.js'
import { feedback, praise } from '../components/feedback.js'
import { choice } from '../renderers/choice.js'
import { sorting } from '../renderers/sorting.js'
import { input } from '../renderers/input.js'
import { speak } from '../accessibility/speech.js'
import { summary } from './summary.js'

export async function playMenu(area, home, settings) {
  const profile = 'profileId=' + state.child.id
  const open = await api('sessions?' + profile + '&state=open')
  if (open.items.length) {
    area.append(
      action('Retrouver mon défi', () => challenge(open.items[0], home), true),
    )
  } else {
    for (const domain of ['math', 'fr']) {
      const { items } = await api('exercises?' + profile + '&domain=' + domain)
      if (domain === 'math') {
        const themes = [
          ['Nombres', 1, 5],
          ['Fractions', 6, 8],
          ['Calcul', 9, 14],
          ['Problèmes', 15, 16],
          ['Mesures', 17, 19],
          ['Espace et données', 20, 22],
        ]
        function topics() {
          const pane = screen('Mathématiques', 'Choisis un thème.')
          for (const [name, min, max] of themes)
            pane.append(
              action(name, () => {
                const list = screen(name, 'Choisis ton défi.')
                for (const skill of items
                  .filter((x) => x.available)
                  .sort((a, b) => a.story.localeCompare(b.story))) {
                  const n = Number(skill.story.slice(1))
                  if (n >= min && n <= max)
                    list.append(
                      action(
                        skill.label,
                        () => configure(skill, home, settings),
                        true,
                      ),
                    )
                }
                list.append(action('Retour', topics))
              }),
            )
          pane.append(action('Mon carnet', home))
        }
        if (items.some((x) => x.available))
          area.append(action('Mathématiques', topics, true))
        continue
      }
      const available = items.filter((x) => x.available)
      if (available.length)
        area.append(
          action(
            'Français',
            frenchMenu(available, home, (skill) =>
              configure(skill, home, settings),
            ),
            true,
          ),
        )
    }
  }
  const wallet = await api('rewards?' + profile)
  const score = document.createElement('p')
  score.className = 'score'
  score.textContent =
    '★ ' +
    wallet.stars +
    ' étoiles · ' +
    wallet.coins +
    ' pièces · ' +
    wallet.badges.length +
    ' badges'
  area.append(score)
}
function configure(skill, home, settings) {
  const area = screen(
    skill.label,
    'Choisis la longueur de ton défi. Tu peux faire une pause à tout moment.',
  )
  const form = document.createElement('form')
  form.innerHTML =
    '<label>Nombre de questions<select name="size"><option>5</option><option>6</option><option>7</option><option>8</option></select></label>'
  if (settings.fluencyAllowed && skill.fluencyCapable) {
    const label = document.createElement('label')
    label.innerHTML =
      '<input type="checkbox" name="timed"> Mode Fluence : mesurer mon temps sans limite'
    form.append(label)
  }
  submit(form, async ({ size, timed }) => {
    const created = await api('sessions', 'POST', {
      skillId: skill.skillId,
      size: Number(size),
      mode: timed ? 'fluency' : 'zen',
    })
    await challenge(created, home)
  }).textContent = 'Commencer'
  area.append(form, action('Retour', home))
}

export async function challenge(s, home) {
  if (s.state === 'completed' || s.state === 'abandoned')
    return summary(s, home)
  const path = 'sessions/' + s.id
  let busy = false,
    closed = false
  const update = (action) =>
    api(path, 'PATCH', { action, revision: s.revision })
  async function interact(callback) {
    if (busy || closed) return
    busy = true
    try {
      return await callback()
    } catch (err) {
      if (err.status === 409 && !closed) {
        const fresh = await api(path)
        await challenge(fresh, home)
        message('Ton défi a été remis à jour.')
      } else throw err
    } finally {
      busy = false
    }
  }
  function step(name) {
    return interact(async () => {
      const next = await update(name)
      if (!closed) await challenge(next, home)
    })
  }
  if (s.state === 'paused') {
    const area = screen(
      'Pause',
      'Ton défi est enregistré. Reviens quand tu veux.',
    )
    area.append(
      action('Reprendre', () => step('resume'), true),
      action('Mon carnet', home),
      action('Quitter le défi', () => {
        const confirm = screen(
          'Quitter le défi ?',
          'Tu garderas tes étoiles. Les pièces sont données à la fin du défi.',
        )
        confirm.append(
          action('Garder ma pause', () => challenge(s, home)),
          action('Terminer sans les pièces', () => step('abandon')),
        )
      }),
    )
    return
  }
  const item = await api('exercises/' + s.itemId)
  const pending = s.screen === 'pending'
  const terminal = pending || s.screen === 'feedback'
  const title = 'Question ' + s.position + ' sur ' + s.size
  const area = screen(
    pending
      ? 'Merci pour ta lecture !'
      : terminal
        ? praise(item.result, item.aid, item.story)
        : title,
    pending
      ? 'Un adulte pourra noter ta lecture après le défi.'
      : terminal
        ? [s.guidance, item.explanation].filter(Boolean).join(' ')
        : item.prompt,
    true,
  )
  progress(area, s)
  const tools = document.createElement('div')
  tools.className = 'row'
  if (terminal) {
    if (item.story === 'F02') proof(area, item)
    const score = document.createElement('p')
    score.className = 'score'
    score.textContent = title + ' · ★ +1 étoile'
    const last = s.position === s.size
    area.append(
      score,
      action(
        last ? 'Voir mon bilan' : 'Question suivante',
        () => step(last ? 'complete' : 'next'),
        true,
      ),
    )
  } else {
    const { stimulus } = item
    if (item.domain === 'fr') {
      if (item.type !== 'dictation')
        reading(area, item, () =>
          interact(async () => {
            Object.assign(s, await update('target_audio'))
            return !closed
          }),
        )
    } else if (stimulus.text) {
      const text = document.createElement('p')
      text.className = ['passage', 'story', 'writing'].includes(stimulus.kind)
        ? 'passage'
        : 'equation'
      text.textContent = stimulus.text
      area.append(text)
    }
    if (item.domain !== 'fr' && stimulus.spoken)
      area.append(action('Écouter la question', () => speak(stimulus.spoken)))
    if (item.hint)
      feedback(area, 'Essaie avec cet indice. ' + (s.guidance || item.hint))
    diagram(area, item)
    if (item.type === 'observation') {
      area.append(
        action(
          'J’ai lu avec un adulte',
          () => step('submit_observation'),
          true,
        ),
      )
    } else {
      const form = document.createElement('form')
      const render = {
        dictation,
        fraction,
        grid,
        time,
        money,
        columns,
        steps,
        choice,
        multiChoice: choice,
        order: sorting,
        integer: input,
        text: input,
      }[item.type]
      const read = render(form, item)
      if (item.domain === 'fr' && item.type === 'text') {
        const more = action('Lettres accentuées', () => {
          more.remove()
          accents(form)
        })
        form.append(more)
      }
      submit(form, () =>
        interact(async () => {
          const answer = read()
          const result = await api('attempts', 'POST', {
            sessionId: s.id,
            itemId: s.itemId,
            revision: s.revision,
            answer,
          })
          if (!closed) await challenge({ ...s, ...result }, home)
        }),
      ).textContent = 'Vérifier'
      area.append(form)
    }
    if (!item.hint) tools.append(action('Un indice', () => step('hint')))
  }
  tools.append(action('Pause', () => step('pause')))
  area.append(tools)
  const counter = document.createElement('span')
  let elapsed = s.timedMs,
    last = Date.now()
  function paint() {
    if (s.mode === 'fluency')
      counter.textContent =
        'Temps : ' + Math.floor((elapsed + Date.now() - last) / 1000) + ' s'
  }
  if (s.mode === 'fluency') {
    paint()
    tools.append(
      counter,
      action('Revenir en mode Zen', () => step('zen')),
    )
  }
  // Une pulsation valide le temps actif et synchronise la révocation adulte.
  const heartbeat = setInterval(async () => {
    if (busy || document.hidden || closed) return
    try {
      const fresh = await update('heartbeat')
      if (!closed) {
        elapsed = fresh.timedMs
        last = Date.now()
      }
    } catch (e) {
      if (!closed && e.status === 409 && !busy)
        await api(path)
          .then((row) => {
            if (!closed && !busy) return challenge(row, home)
          })
          .catch(() => message('Recharge ton carnet.'))
    }
  }, 10000)
  const timer = s.mode === 'fluency' ? setInterval(paint, 1000) : null
  function hide() {
    if (document.hidden && !busy)
      step('pause').catch(() => message('Reviens à ton carnet pour reprendre.'))
  }
  document.addEventListener('visibilitychange', hide)
  onLeave(() => {
    closed = true
    clearInterval(heartbeat)
    clearInterval(timer)
    document.removeEventListener('visibilitychange', hide)
  })
}
