import { readFileSync } from 'node:fs'
import { atomic } from './transaction.js'
const catalog = {
  domains: 'INSERT INTO domains VALUES(?,?) ON CONFLICT(id) DO NOTHING',
  skills:
    'INSERT INTO skills(id,domain_id,story,label,source_page,position) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
  rewards:
    'INSERT INTO rewards(id,kind,label) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING',
}
export function seed(db) {
  atomic(db, () => {
    for (const [table, sql] of Object.entries(catalog)) {
      const rows = JSON.parse(
        readFileSync(
          new URL('../../db/seed/' + table + '.json', import.meta.url),
        ),
      )
      const insert = db.prepare(sql)
      for (const row of rows) insert.run(...row)
    }
  })
}
