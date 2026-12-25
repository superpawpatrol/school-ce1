import { node } from '../renderers/diagram.js'
export function image(path) {
  const img = document.createElement('img')
  img.src = '/assets/images/' + path + '.svg'
  img.alt = ''
  return img
}
export function avatar(asset) {
  const box = node('div', '', 'avatar')
  box.append(image('avatars/renard'))
  if (asset !== 'renard') box.append(image('accessories/' + asset))
  return box
}
export function badgeCard(b) {
  const card = node('div', '', 'badge-card')
  card.append(
    image('badges/maitrise'),
    node('strong', b.label),
    node('p', new Date(b.date).toLocaleDateString('fr-FR')),
    node('p', b.reason),
  )
  return card
}
