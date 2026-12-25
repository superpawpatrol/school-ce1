import { task, pick, signs, relation } from './common.js'
export function units(draw, l, p) {
  if (p % 4 === 1) {
    const [object, unit] = pick(draw, [
      ['un crayon', 'cm'],
      ['une porte', 'm'],
      ['un trajet entre deux villes', 'km'],
      ['une gomme', 'g'],
      ['un vélo', 'kg'],
    ])
    const mass = unit.endsWith('g')
    return task(
      'choice',
      'Choisis une unité adaptée pour mesurer ' +
        (mass ? 'la masse' : 'la longueur') +
        '.',
      'unit',
      object,
      {},
      unit,
      'Pense à un objet de taille ou de masse voisine.',
      'Pour ' + object + ', on utilise généralement les ' + unit + '.',
      mass ? ['kg', 'g'] : ['cm', 'm', 'km'],
    )
  }
  if (p % 4 === 2) {
    const a = 1 + draw(l + 1),
      b = 1 + draw(99)
    return task(
      'integer',
      'Convertis en centimètres.',
      'length',
      a + ' m ' + b + ' cm',
      { a, b },
      100 * a + b,
      'Un mètre vaut cent centimètres.',
      a + ' × 100 + ' + b + ' = ' + (100 * a + b) + ' cm.',
    )
  }
  if (p % 4 === 3) {
    const a = 50 * (1 + draw(30))
    return task(
      'choice',
      'Choisis la masse la plus lourde.',
      'mass',
      a + ' g ou 1 kg',
      { a },
      a === 1000 ? 'Même masse' : a > 1000 ? a + ' g' : '1 kg',
      'Compare tout en grammes.',
      '1 kg = 1 000 g. ' + a + ' g ' + relation(a, 1000) + ' 1 000 g.',
      [a + ' g', '1 kg', 'Même masse'],
    )
  }
  const mass = draw(2)
  return task(
    'integer',
    mass ? 'Convertis en grammes.' : 'Convertis en mètres.',
    'convert',
    mass ? '1 kg' : '1 km',
    {},
    1000,
    'Le début « kilo » signifie mille.',
    mass ? '1 kg = 1 000 g.' : '1 km = 1 000 m.',
  )
}
export const euros = (n) =>
  Math.floor(n / 100) + ',' + String(n % 100).padStart(2, '0') + ' €'
export function money(draw, l, p) {
  const a = 1 + draw([0, 499, 999, 1999][l]),
    b = 1 + draw(900)
  if (p % 4 === 3)
    return task(
      'choice',
      'Compare les deux prix.',
      'prices',
      euros(a) + ' ? ' + euros(b),
      { a, b },
      relation(a, b),
      'Compare les euros puis les centimes.',
      a + ' centimes ' + relation(a, b) + ' ' + b + ' centimes.',
      signs,
    )
  const paid = [0, 500, 1000, 2000][l],
    change = p % 4 === 0,
    n = change ? paid - a : a,
    write = p % 4 === 1
  return task(
    'money',
    write
      ? 'Écris le prix en euros avec une virgule.'
      : change
        ? 'Rends la monnaie.'
        : 'Compose le prix.',
    write ? 'price' : 'coins',
    write
      ? Math.floor(a / 100) + ' € et ' + (a % 100) + ' centimes'
      : change
        ? 'Prix ' + euros(a) + '. Tu reçois ' + euros(paid) + '.'
        : euros(a),
    {},
    n,
    'Un euro vaut cent centimes. ' +
      (change
        ? 'Complète le prix pour arriver à la somme reçue.'
        : 'Après la virgule, écris deux chiffres.'),
    (change ? euros(paid) + ' − ' + euros(a) + ' = ' : '') +
      euros(n) +
      ', soit ' +
      n +
      ' centimes.',
  )
}
export const hour = (n) =>
  Math.floor(n / 60) + ' h ' + String(n % 60).padStart(2, '0')
export function clock(draw, l, p) {
  const start = 60 * (1 + draw(18)) + 15 * draw(4),
    end = start + 15 * (1 + draw(4 * l)),
    period =
      start < 720 ? 'du matin' : start < 1080 ? 'de l’après-midi' : 'du soir'
  if (p % 3 === 0) {
    const stops = []
    for (let i = start - (start % 60) + 60; i < end; i += 60)
      stops.push(hour(i))
    return task(
      'time',
      'Combien de temps s’écoule ?',
      'duration',
      hour(start) + ' → ' + hour(end),
      { start, end },
      end - start,
      'Avance de quart d’heure en quart d’heure. Chaque pas vaut 15 minutes.',
      [hour(start), ...stops, hour(end)].join(' puis ') +
        '. Durée : ' +
        hour(end - start) +
        '.',
    )
  }
  const read = p % 3 === 1
  return task(
    'time',
    read
      ? 'Lis l’heure ' + period + ' sur 24 heures.'
      : 'Règle les aiguilles sur 24 heures.',
    read ? 'clock' : 'setTime',
    read ? '' : hour(start),
    read ? { angle: (start % 720) / 2 } : {},
    start,
    'La petite aiguille indique les heures. Un tour de la grande vaut 60 minutes.',
    hour(start) +
      ' ' +
      period +
      '. La grande aiguille indique ' +
      (start % 60) +
      ' minutes.',
    [],
    read ? 'Observe les deux aiguilles.' : hour(start),
  )
}
