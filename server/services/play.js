import { submit } from '../pedagogy/french/observation.js'
import { randomUUID } from 'node:crypto'
import { invalid, denied, fail, checkRevision, fields } from '../http/errors.js'
import {
  latest,
  conflict,
  summary,
  saveSession,
} from '../storage/repositories/sessions.js'
import { createItem, catalog } from './catalog.js'
import { pay } from './rewards.js'

export function start(ctx) {
  const { db, actor, body } = ctx
  fields(body, ['skillId', 'mode', 'size', 'noLocalVoice'])
  const { skillId, size, mode = 'zen', noLocalVoice = false } = body
  if (
    typeof noLocalVoice !== 'boolean' ||
    typeof skillId !== 'string' ||
    !Number.isInteger(size) ||
    size < 5 ||
    size > 8 ||
    !['zen', 'fluency'].includes(mode)
  )
    invalid()
  const open = db
    .prepare('SELECT id FROM sessions WHERE profile_id=? AND ended_at IS NULL')
    .get(actor.id)
  if (open)
    throw Object.assign(Error('Un défi est déjà ouvert.'), {
      status: 409,
      code: 'OPEN_SESSION',
      sessionId: open.id,
    })
  if (
    mode === 'fluency' &&
    !db
      .prepare(
        'SELECT 1 FROM skills,accessibility_settings WHERE skills.id=? AND profile_id=? AND fluency_capable=1 AND fluency_allowed=1',
      )
      .get(skillId, actor.id)
  )
    denied()
  const skill = db
    .prepare('SELECT domain_id FROM skills WHERE id=?')
    .get(skillId)
  if (!skill) invalid()
  if (
    !catalog(db, actor.id, skill.domain_id, noLocalVoice).find(
      (x) => x.skillId === skillId,
    )?.unlocked
  )
    fail(409, 'LOCKED', 'Termine la mission précédente pour ouvrir celle-ci.')
  const id = randomUUID()
  db.prepare(
    "INSERT INTO sessions(id,profile_id,skill_id,state,mode,size,started_at,timing) VALUES(?,?,?,'active',?,?,?,?)",
  ).run(
    id,
    actor.id,
    skillId,
    mode,
    size,
    new Date(ctx.now()).toISOString(),
    mode === 'zen' ? 'none' : 'running',
  )
  const s = db.prepare('SELECT * FROM sessions WHERE id=?').get(id)
  createItem(db, s, 1)
  ctx.ticks.set(id, ctx.now())
  return [201, summary(db, s)]
}
// L'horloge de présence est propre au processus. Une reprise ne compte jamais le temps d’arrêt.
export function tick(ctx, s) {
  const time = ctx.now()
  const elapsed =
    s.state === 'active'
      ? Math.min(15000, Math.max(0, time - (ctx.ticks.get(s.id) ?? time)))
      : 0
  s.active_ms += elapsed
  if (s.mode === 'fluency') s.timed_ms += elapsed
  ctx.ticks.set(s.id, time)
}
export function markAid(db, item, kind) {
  if (!['question', 'hint'].includes(item.screen)) conflict()
  const aid = item.aid === 'none' || item.aid === kind ? kind : 'both'
  const screen = kind === 'hint' ? 'hint' : item.screen
  db.prepare('UPDATE session_items SET screen=?,aid=? WHERE id=?').run(
    screen,
    aid,
    item.id,
  )
}
export function change(ctx, s) {
  const { body, db } = ctx
  fields(body, ['revision', 'action'])
  checkRevision(body.revision, s.revision)
  if (s.ended_at) conflict()
  const item = latest(db, s.id)
  const { action } = body
  if (
    ![
      'pause',
      'resume',
      'abandon',
      'heartbeat',
      'next',
      'complete',
      'hint',
      'target_audio',
      'submit_observation',
      'zen',
    ].includes(action)
  )
    invalid()
  if (s.state === 'paused' && !['resume', 'abandon', 'zen'].includes(action))
    conflict()
  if (action === 'resume' && s.state !== 'paused') conflict()
  if (action === 'next' || action === 'complete') {
    if (
      !['feedback', 'pending'].includes(item.screen) ||
      (action === 'next') !== item.position < s.size
    )
      conflict()
  }
  if (
    action === 'target_audio' &&
    JSON.parse(item.snapshot_json).public.domain !== 'fr'
  )
    invalid()
  if (action === 'submit_observation') submit(db, s, item)
  if (
    action === 'target_audio' &&
    JSON.parse(item.snapshot_json).public.type === 'dictation'
  ) {
    if (!['question', 'hint'].includes(item.screen)) conflict()
  } else if (['target_audio', 'hint'].includes(action))
    markAid(db, item, action)
  if (action === 'next') {
    createItem(db, s, item.position + 1)
    if (item.screen !== 'pending')
      db.prepare("UPDATE session_items SET screen='done' WHERE id=?").run(
        item.id,
      )
  }
  tick(ctx, s)
  if (action === 'zen' && s.mode === 'fluency') {
    s.mode = 'zen'
    s.timing = 'partial'
  }
  if (action === 'pause') s.state = 'paused'
  if (action === 'resume') s.state = 'active'
  if (['complete', 'abandon'].includes(action)) {
    s.state = action === 'complete' ? 'completed' : 'abandoned'
    s.ended_at = new Date(ctx.now()).toISOString()
    if (s.mode === 'fluency')
      s.timing = action === 'complete' ? 'complete' : 'partial'
    if (action === 'complete') pay(db, s)
    ctx.ticks.delete(s.id)
  }
  if (action !== 'heartbeat') s.revision++
  saveSession(db, s)
  return [200, summary(db, s)]
}
