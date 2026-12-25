import { api } from '../api.js'
import { state, message } from '../state.js'
import { screen } from '../navigation.js'
import { action } from '../components/controls.js'
import { avatar, badgeCard } from '../components/avatar.js'
import { node } from '../renderers/diagram.js'
export function collection(wallet, home) {
  const area = screen(
    'Mes badges',
    wallet.badges.length
      ? 'Retrouve les défis que tu maîtrises.'
      : 'Continue à ton rythme. Tes badges apparaîtront ici.',
  )
  area.append(action('Mon carnet', home), ...wallet.badgeDetails.map(badgeCard))
}
export async function shop(home) {
  const profile = state.child
  const wallet = await api('rewards?profileId=' + profile.id)
  const area = screen(
    'Mon renard',
    'Choisis un accessoire pour le voir sur ton renard.',
  )
  async function equip(asset) {
    await api('profiles/' + profile.id, 'PATCH', {
      avatar: asset,
      revision: profile.revision,
    })
    await home()
    message('Ton renard est prêt !')
  }
  const back = () => shop(home)
  const balance =
    'Il te reste ' +
    wallet.coins +
    (wallet.coins === 1 ? ' pièce.' : ' pièces.')
  area.append(avatar(profile.avatar), node('p', balance, 'score'))
  for (const item of wallet.shop) {
    const price = item.owned ? 'Dans ma collection' : item.cost + ' pièces'
    area.append(
      action(item.label + ' · ' + price, () => {
        const missing = item.cost - wallet.coins
        const prompt = item.owned
          ? 'Tu peux le mettre gratuitement.'
          : missing > 0
            ? 'Il te manque ' +
              missing +
              (missing === 1 ? ' pièce.' : ' pièces.')
            : 'Veux-tu dépenser ' + item.cost + ' pièces ?'
        const preview = screen(item.label, prompt)
        preview.append(avatar(item.asset), node('p', balance, 'score'))
        if (item.owned)
          preview.append(action('Équiper', () => equip(item.asset), true))
        else if (missing <= 0)
          preview.append(
            action(
              'Confirmer mon achat',
              async () => {
                await api('rewards', 'POST', { rewardId: item.id })
                await back()
                message('Bravo ! Ton accessoire est dans ta collection.')
              },
              true,
            ),
          )
        preview.append(action('Annuler', back))
      }),
    )
  }
  if (profile.avatar !== 'renard')
    area.append(action('Enlever mon accessoire', () => equip('renard')))
  area.append(action('Mon carnet', home))
}
