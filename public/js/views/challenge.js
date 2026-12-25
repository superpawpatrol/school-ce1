import { world } from './map.js'
import { avatar } from '../components/avatar.js'
import { shop, collection } from './shop.js'
import { reading, proof } from '../renderers/reading.js'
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
import { speak, localVoice, watchLocalVoice } from '../accessibility/speech.js'
import { summary } from './summary.js'

export async function playMenu(area, home, settings) {
  const profile = 'profileId=' + state.child.id
  const open = await api('sessions?' + profile + '&state=open')
  if (!area.isConnected) return
  const active = open.items[0]
  const resume = () => challenge(active, home)
  if (active) area.append(action('Retrouver mon défi', resume, true))
  const worlds = document.createElement('div')
  worlds.className = 'pair'
  for (const domain of ['math', 'fr']) {
    const noLocalVoice = domain === 'fr' && !localVoice()
    const { items } = await api(
      'exercises?' +
        profile +
        '&domain=' +
        domain +
        (noLocalVoice ? '&noLocalVoice=true' : ''),
    )
    if (!area.isConnected) return
    worlds.append(
      world(
        domain,
        items,
        (skill) => {
          if (active) {
            message(
              'Reprends ton défi en cours avant de commencer une autre mission.',
            )
            return
          }
          configure(skill, home, settings, items, noLocalVoice)
        },
        home,
        resume,
      ),
    )
  }
  const wallet = await api('rewards?' + profile)
  if (!area.isConnected) return
  const menu = document.createElement('div')
  menu.className = 'row'
  const buddy = action('Mon renard · ' + wallet.coins + ' pièces', () =>
    shop(home),
  )
  buddy.prepend(avatar(state.child.avatar))
  menu.append(
    buddy,
    action(
      '★ ' +
        wallet.stars +
        ' étoiles · Mes badges (' +
        wallet.badges.length +
        ')',
      () => collection(wallet, home),
    ),
  )
  area.append(worlds, menu)
}
function configure(skill, home, settings, items, noLocalVoice) {
  const dictating = skill.story === 'F04'
  const missing = dictating && !localVoice()
  const reload = () => configure(skill, home, settings, items, noLocalVoice)
  const area = screen(
    skill.label,
    missing
      ? 'La voix française locale manque. Demande à un adulte de l’installer.'
      : 'Choisis la longueur de ton défi. Tu peux faire une pause à tout moment.',
  )
  if (dictating) {
    onLeave(
      watchLocalVoice((ready) => {
        if (ready === missing) reload()
      }),
    )
  }
  if (missing) {
    const next = items.slice(items.indexOf(skill) + 1).find((x) => x.available)
    if (next)
      area.append(
        action('Continuer avec ' + next.label, () =>
          configure(next, home, settings, items, true),
        ),
      )
    area.append(action('Vérifier la voix', reload))
    area.append(action('Choisir un autre défi', home, true))
    return
  }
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
    if (dictating && !localVoice()) return reload()
    const created = await api('sessions', 'POST', {
      skillId: skill.skillId,
      ...(noLocalVoice && !dictating ? { noLocalVoice: true } : {}),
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
  let disposeGuide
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
        disposeGuide = reading(area, item, () =>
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
    disposeGuide?.()
    closed = true
    clearInterval(heartbeat)
    clearInterval(timer)
    document.removeEventListener('visibilitychange', hide)
  })
}
