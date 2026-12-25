import { random } from './random.js'
import { numbers } from './numbers.js'
import { calculation } from './calculation.js'
const registry = new Map([
  ['numbers.compare', numbers],
  ['calculation.tables', calculation],
])
export function generate(spec, level, seed, position) {
  const fn = registry.get(spec.generator)
  if (!fn || spec.generatorVersion !== 1) throw Error('Générateur inconnu')
  return fn(random(seed), level, position)
}
