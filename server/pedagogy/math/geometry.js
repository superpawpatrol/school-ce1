import { task, pick } from './common.js'
export function shapes(draw, l, p) {
  const solid = p % 3 === 0,
    labels = solid
      ? ['cube', 'pavé droit', 'boule']
      : [
          'carré',
          'rectangle',
          'triangle',
          'triangle rectangle',
          'cercle',
          'disque',
        ]
  const index = draw(labels.length),
    shape = labels[index],
    features = solid
      ? [
          'Six faces carrées comme un dé.',
          'Des faces rectangulaires comme une boîte de chaussures.',
          'Elle roule comme une balle.',
        ]
      : [
          'Quatre côtés égaux et quatre angles droits.',
          'Quatre angles droits et deux longueurs différentes.',
          'Trois côtés sans angle droit ici.',
          'Trois côtés et un angle droit marqué.',
          'Seulement le contour rond.',
          'Tout l’intérieur du cercle est rempli.',
        ]
  return task(
    'choice',
    'Choisis le nom le plus précis ' +
      (solid ? 'du solide.' : 'de la figure plane.'),
    solid ? 'solid' : 'plane',
    '',
    {
      index,
      angle: pick(draw, [0, 15, 30, 45, 60, 90].slice(0, 2 * l)),
      scale: 80 + draw(21),
    },
    shape,
    solid
      ? 'Observe les faces. Peut-il rouler dans toutes les directions ?'
      : 'Observe le contour, les côtés et les angles.',
    shape + ' : ' + features[index],
    labels,
    features[index],
  )
}
export function robot(draw, l) {
  const size = l === 1 ? 4 : l + 3,
    start = draw(size * size),
    target = (start + 1 + draw(size * size - 1)) % (size * size),
    direction = draw(4)
  const name = (i) => 'ABCDEF'[i % size] + (1 + Math.floor(i / size))
  const dx = (target % size) - (start % size),
    dy = Math.floor(target / size) - Math.floor(start / size)
  const path = [
    dx && Math.abs(dx) + ' pas vers la ' + (dx > 0 ? 'droite' : 'gauche'),
    dy && Math.abs(dy) + ' pas vers le ' + (dy > 0 ? 'bas' : 'haut'),
  ]
    .filter(Boolean)
    .join(' puis ')
  return task(
    'grid',
    'Guide le robot jusqu’à ' + name(target) + '.',
    'robot',
    'Départ ' +
      name(start) +
      ' vers ' +
      ['le haut', 'la droite', 'le bas', 'la gauche'][direction],
    { size, start, target, direction },
    target,
    'Tourne sur place, puis avance dans le sens de la flèche.',
    'Depuis ' +
      name(start) +
      ', fais ' +
      path +
      ' pour rejoindre ' +
      name(target) +
      '.',
  )
}
