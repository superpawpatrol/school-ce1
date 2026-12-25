import { randomUUID } from 'node:crypto'
export function grant(db, s, kind, itemId = null, coins = 0) {
  const reward = db
    .prepare(
      'SELECT id FROM rewards WHERE kind=? AND (skill_id IS NULL OR skill_id=?)',
    )
    .get(kind, s.skill_id)
  if (!reward) throw Error('Récompense absente')
  if (
    kind === 'badge' &&
    db
      .prepare(
        'SELECT 1 FROM profile_rewards WHERE profile_id=? AND reward_id=?',
      )
      .get(s.profile_id, reward.id)
  )
    return
  db.prepare('INSERT INTO profile_rewards VALUES(?,?,?,?,?,?,?,?)').run(
    randomUUID(),
    s.profile_id,
    reward.id,
    kind,
    s.id,
    itemId,
    coins,
    new Date().toISOString(),
  )
}
export function totals(db, profileId, sessionId = null) {
  const args = [profileId, sessionId, sessionId]
  const where = ' WHERE p.profile_id=? AND (? IS NULL OR p.session_id=?)'
  const { stars, coins } = db
    .prepare(
      "SELECT count(*) FILTER(WHERE kind='star') AS stars,coalesce(sum(coin_delta),0) AS coins FROM profile_rewards p" +
        where,
    )
    .get(...args)
  const badgeDetails = db
    .prepare(
      'SELECT p.reward_id AS id,r.label,r.skill_id AS skillId,p.granted_at AS date FROM profile_rewards p JOIN rewards r ON r.id=p.reward_id' +
        where +
        " AND p.kind='badge' ORDER BY p.granted_at",
    )
    .all(...args)
    .map((b) => ({
      ...b,
      reason:
        'Au palier 3, au moins quatre réussites sans aide sur cinq, dont la dernière, sur deux défis ou plus et au moins trois exercices différents.',
    }))
  return { stars, coins, badges: badgeDetails.map((b) => b.id), badgeDetails }
}
export function stock(db, profile) {
  return db
    .prepare(
      `SELECT id,asset,label,cost,EXISTS(SELECT 1 FROM profile_rewards p WHERE p.profile_id=? AND p.reward_id=r.id) AS owned FROM rewards r WHERE kind='accessory' ORDER BY cost,id`,
    )
    .all(profile)
    .map((r) => ({ ...r, owned: Boolean(r.owned) }))
}
export function debit(db, profile, article) {
  db.prepare(
    "INSERT INTO profile_rewards(id,profile_id,reward_id,kind,coin_delta,granted_at) VALUES(?,?,?,'accessory',?,?)",
  ).run(
    randomUUID(),
    profile,
    article.id,
    -article.cost,
    new Date().toISOString(),
  )
}
