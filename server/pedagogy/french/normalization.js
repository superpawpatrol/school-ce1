// Conserver les accents, apostrophes, espaces internes et traits d’union.
export const normalize = (s) =>
  s.trim().normalize('NFC').toLocaleLowerCase('fr-FR')
export function agreement(text, expected) {
  const parts = (s) => normalize(s).replace(/\.$/, '').split(' ')
  const words = parts(text),
    reference = parts(expected)
  const verb = words.pop() === reference.pop()
  return { nominal: words.join(' ') === reference.join(' '), verb }
}
export function accentOnly(text, expected) {
  const plain = (s) => normalize(s).normalize('NFD').replace(/\p{M}/gu, '')
  return (
    plain(text) === plain(expected) && normalize(text) !== normalize(expected)
  )
}
