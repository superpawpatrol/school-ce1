import { random } from './random.js'
import { numbers } from './numbers.js'
import { calculation } from './calculation.js'
import { count, writing, compare, line, rank } from './numbers.js'
import { share, compareFractions, operations } from './fractions.js'
import {
  tables,
  facts,
  shifts,
  compensate,
  columns,
  rows,
} from './calculation.js'
import { additive, groups } from './problems.js'
import { units, money, clock } from './measures.js'
import { shapes, robot } from './geometry.js'
import { data } from './data.js'
const pilots = new Map([
  ['numbers.count', (...args) => count(...args, true)],
  ['fraction.share', (...args) => share(...args, true)],
  ['fraction.compare', (...args) => compareFractions(...args, true)],
  ['numbers.compare', numbers],
  ['calculation.tables', calculation],
])
const registry = new Map([
  ['numbers.count', count],
  ['numbers.writing', writing],
  ['numbers.compare', compare],
  ['numbers.line', line],
  ['numbers.rank', rank],
  ['fraction.share', share],
  ['fraction.compare', compareFractions],
  ['fraction.operations', operations],
  ['calculation.tables', tables],
  ['calculation.facts', facts],
  ['calculation.shifts', shifts],
  ['calculation.compensate', compensate],
  ['calculation.columns', columns],
  ['calculation.rows', rows],
  ['problems.additive', additive],
  ['problems.groups', groups],
  ['measures.units', units],
  ['measures.money', money],
  ['measures.clock', clock],
  ['geometry.shapes', shapes],
  ['geometry.robot', robot],
  ['data.read', data],
])
export function generate(
  { generator: id, generatorVersion: v },
  level,
  seed,
  position,
) {
  const fn =
    pilots.has(id) && v === 1
      ? pilots.get(id)
      : v === (pilots.has(id) ? 2 : 1)
        ? registry.get(id)
        : null
  if (!fn || ![1, 2, 3].includes(level)) throw Error('Générateur inconnu')
  return fn(random(seed), level, position)
}
