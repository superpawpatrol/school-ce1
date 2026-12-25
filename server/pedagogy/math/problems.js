import { task } from './common.js'
function story(text, unit, steps, bars, explanation) {
  return task(
    'steps',
    'Trouve la réponse en ' + unit + '.',
    'story',
    text,
    { unit, bars, count: steps.length },
    { unit, steps },
    'Dessine les groupes. Le point d’interrogation représente ce que tu cherches.',
    explanation + ' Réponse en ' + unit + ' : ' + steps.at(-1) + '.',
  )
}
export function additive(draw, l, p) {
  const a = 2 + draw(l * 20),
    b = 1 + draw(l * 10),
    c = 1 + draw(a)
  if (p % 3 === 1)
    return story(
      'Sur ' +
        (a + b) +
        ' perles, ' +
        b +
        ' sont rouges. Les autres sont bleues. Combien sont bleues ?',
      'perles',
      [a],
      [a + b, b, '?'],
      b + ' + ' + a + ' = ' + (a + b) + '.',
    )
  const two = p % 3 === 0
  return story(
    'Tu as ' +
      a +
      ' cartes rouges et ' +
      b +
      ' cartes bleues. ' +
      (two ? 'Tu donnes ' + c + ' cartes. ' : '') +
      'Combien en as-tu maintenant ?',
    'cartes',
    two ? [a + b, a + b - c] : [a + b],
    ['?', a, b, ...(two ? ['− ' + c] : [])],
    a +
      ' + ' +
      b +
      ' = ' +
      (a + b) +
      '. ' +
      (two ? a + b + ' − ' + c + ' = ' + (a + b - c) + '.' : ''),
  )
}
export function groups(draw, l, p) {
  const a = 2 + draw(2 * l + 1),
    b = 2 + draw(2 * l + 2),
    c = 1 + draw(9),
    n = a * b
  if (p % 4 === 1)
    return story(
      'Répartis ' +
        n +
        ' billes dans ' +
        a +
        ' sachets égaux. Combien de billes par sachet ?',
      'billes',
      [b],
      [n, ...Array(a).fill('?')],
      a + ' × ' + b + ' = ' + n + '.',
    )
  if (p % 4 === 2)
    return story(
      'Mets ' +
        n +
        ' billes en sachets de ' +
        b +
        '. Combien de sachets remplis-tu ?',
      'sachets',
      [a],
      [n, b, '…', '? groupes'],
      a + ' × ' + b + ' = ' + n + '.',
    )
  const two = p % 4 === 0
  return story(
    'Tu as ' +
      a +
      ' boîtes de ' +
      b +
      ' crayons' +
      (two ? ' et ' + c + ' crayons seuls' : '') +
      '. Combien de crayons en tout ?',
    'crayons',
    two ? [n, n + c] : [n],
    ['?', ...Array(a).fill(b), ...(two ? ['+ ' + c] : [])],
    a +
      ' × ' +
      b +
      ' = ' +
      n +
      '. ' +
      (two ? n + ' + ' + c + ' = ' + (n + c) + '.' : ''),
  )
}
