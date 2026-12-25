import { checkCoverage } from '../pedagogy/french/bank.js'
import { readFileSync } from 'node:fs'
import { atomic } from './transaction.js'
import { publish } from './repositories/catalog.js'
function entries(path) {
  return JSON.parse(
    readFileSync(new URL('../../db/seed/' + path + '.json', import.meta.url)),
  )
}
export function seed(db) {
  atomic(db, () => {
    for (const row of entries('domains'))
      db.prepare(
        'INSERT INTO domains VALUES(?,?) ON CONFLICT(id) DO NOTHING',
      ).run(...row)
    for (const row of entries('skills'))
      db.prepare(
        'INSERT INTO skills VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET label=excluded.label,fluency_capable=excluded.fluency_capable',
      ).run(...row)
    for (const row of entries('rewards'))
      db.prepare(
        'INSERT INTO rewards(id,kind,label,skill_id,cost,asset) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
      ).run(...row.slice(0, 4), row[4] ?? 0, row[5] ?? null)
    const bank = ['reading', 'spelling', 'grammar', 'vocabulary'].flatMap(
      (file) => entries('french/' + file),
    )
    checkCoverage(bank)
    for (const entry of [...entries('math/generators'), ...bank])
      publish(db, entry)
  })
}
