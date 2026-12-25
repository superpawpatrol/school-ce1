import { screen } from '../navigation.js'
import { action } from '../components/controls.js'
export function summary(s, home) {
  const area = screen(
    s.state === 'completed' ? 'Défi terminé !' : 'À bientôt !',
    'Tu gardes tes étoiles. Tu peux te reposer ou revenir au carnet.',
  )
  const score = document.createElement('p')
  score.className = 'score'
  score.textContent =
    '★ ' +
    s.stars +
    ' étoile' +
    (s.stars > 1 ? 's' : '') +
    ' · ' +
    s.coinsGranted +
    ' pièce' +
    (s.coinsGranted > 1 ? 's' : '')
  area.append(score)
  if (s.pending) {
    const note = document.createElement('p')
    note.textContent = 'Lectures en attente de ton adulte : ' + s.pending
    area.append(note)
  }
  for (const badge of s.badgeDetails) {
    const p = document.createElement('p')
    p.textContent =
      'Badge obtenu : ' +
      badge.label +
      ' · ' +
      new Date(badge.date).toLocaleDateString('fr-FR')
    area.append(p)
  }
  area.append(action('Mon carnet', home, true))
}
