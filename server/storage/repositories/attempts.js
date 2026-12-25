import { randomUUID } from 'node:crypto'
export function record(db, item, correct, instant) {
  const ordinal = db
    .prepare('SELECT count(*)+1 FROM attempts WHERE item_id=?')
    .pluck()
    .get(item.id)
  const terminal = correct || ordinal === 2
  const attemptId = randomUUID()
  db.prepare('INSERT INTO attempts VALUES(?,?,?,?,?,?)').run(
    attemptId,
    item.id,
    ordinal,
    correct ? 'correct' : 'incorrect',
    terminal ? 'explanation' : 'hint',
    instant,
  )
  return { attemptId, ordinal, terminal, correct }
}
