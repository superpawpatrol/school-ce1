import { task } from './common.js'
export function data(draw, l, p) {
  const animals = ['chats', 'chiens', 'lapins'],
    classes = ['CP', 'CE1', 'CE2'],
    i = draw(3)
  if (p % 2) {
    const j = draw(3),
      values = Array.from({ length: 9 }, () => 1 + draw(10 * l)),
      n = values[3 * i + j]
    return task(
      'integer',
      'Combien de ' + animals[i] + ' en ' + classes[j] + ' ?',
      'table',
      'Animaux par classe',
      { values },
      n,
      'Suis la ligne de l’animal et la colonne de la classe.',
      'Au croisement de ' +
        animals[i] +
        ' et ' +
        classes[j] +
        ', on lit ' +
        n +
        '.',
      [],
      animals
        .map(
          (name, k) =>
            name +
            ' : ' +
            classes.map((c, m) => c + ' ' + values[k * 3 + m]).join(', '),
        )
        .join('. '),
    )
  }
  const step = [1, 2, 5][draw(l)],
    values = animals.map(() => 1 + draw(5))
  return task(
    'integer',
    'Combien de votes pour les ' + animals[i] + ' ?',
    'bars',
    'Animal préféré · votes',
    { step, values },
    values[i] * step,
    'Compte les intervalles depuis zéro.',
    'Chaque intervalle vaut ' +
      step +
      ' votes. ' +
      values[i] +
      ' × ' +
      step +
      ' = ' +
      values[i] * step +
      '.',
    [],
    'Chaque intervalle vaut ' +
      step +
      ' votes. ' +
      animals.map((n, k) => n + ' ' + values[k] + ' intervalles').join(', '),
  )
}
