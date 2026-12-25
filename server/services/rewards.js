import { grant, totals, stock, debit } from '../storage/repositories/rewards.js'
export function award(db, s, item, decision) {
  grant(db, s, 'star', item.id)
  if (decision.status === 'acquired') grant(db, s, 'badge', item.id)
}
export function pay(db, s) {
  const { stars } = totals(db, s.profile_id, s.id)
  if (stars !== s.size) throw Error('Défi incomplet')
  grant(db, s, 'coin', null, stars)
}
import { fail, fields, invalid, missing } from '../http/errors.js'
// replay détient le verrou SQLite IMMEDIATE pendant la lecture du solde et le débit.
export function purchase({ db, actor, body }) {
  fields(body, ['rewardId'])
  if (typeof body.rewardId !== 'string') invalid()
  const article = stock(db, actor.id).find((x) => x.id === body.rewardId)
  if (!article) missing()
  if (article.owned) fail(409, 'OWNED', 'Tu possèdes déjà cet accessoire.')
  const { coins } = totals(db, actor.id)
  const delta = article.cost - coins
  if (delta > 0)
    fail(
      409,
      'FUNDS',
      'Il te manque ' + delta + (delta === 1 ? ' pièce.' : ' pièces.'),
    )
  debit(db, actor.id, article)
  return [
    201,
    { rewardId: article.id, owned: true, coins: coins - article.cost },
  ]
}
