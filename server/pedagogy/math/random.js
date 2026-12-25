// Générateur déterministe de variantes, indépendant de l'état global.
export function random(seed) {
  let x = Number(seed) >>> 0
  return (limit) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return Math.floor((x / 4294967296) * limit)
  }
}
