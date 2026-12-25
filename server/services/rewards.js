import { grant, totals } from '../storage/repositories/rewards.js'
export function award(db, s, item, decision) {
  grant(db, s, 'star', item.id)
  if (decision.status === 'acquired') grant(db, s, 'badge', item.id)
}
export function pay(db, s) {
  const { stars } = totals(db, s.profile_id, s.id)
  if (stars !== s.size) throw Error('Défi incomplet')
  grant(db, s, 'coin', null, stars)
}
