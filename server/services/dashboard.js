import { invalid } from '../http/errors.js'
import { journal, reports } from '../storage/repositories/reporting.js'
// Minuit à Paris, y compris les journées de 23 ou 25 heures.
export function midnight(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) invalid()
  const time = Date.parse(day + 'T00:00:00Z')
  if (
    !Number.isFinite(time) ||
    new Date(time).toISOString().slice(0, 10) !== day
  )
    invalid()
  const hour = Number(
    new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris',
      hour: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(time)
      .find((p) => p.type === 'hour').value,
  )
  return new Date(time - hour * 3600000).toISOString()
}
export function dashboard(db, profile, query) {
  const domain = query.get('domain'),
    skill = query.get('skillId'),
    cursor = query.get('cursor')
  const limit = Number(query.get('limit') ?? 10)
  const from = query.has('from') ? midnight(query.get('from')) : ''
  const to = query.has('to') ? midnight(query.get('to')) : '~'
  if (
    from >= to ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50 ||
    (domain !== null && !['fr', 'math'].includes(domain))
  )
    invalid('Vérifiez les dates et les filtres.')
  const stamp =
    cursor &&
    db
      .prepare('SELECT started_at FROM sessions WHERE id=? AND profile_id=?')
      .pluck()
      .get(cursor, profile)
  if (cursor !== null && !stamp) invalid()
  const params = {
    profile,
    domain,
    skill,
    cursor,
    stamp,
    from,
    to,
    take: limit + 1,
  }
  const skills = reports(db, params)
  if (skill !== null && !skills.length) invalid()
  const sessions = journal(db, params)
  const nextCursor = sessions.length > limit ? sessions[limit - 1].id : null
  return {
    profileId: profile,
    skills,
    sessions: sessions.slice(0, limit),
    nextCursor,
  }
}
