// Les écritures sont synchrones et prennent le verrou avant la première lecture.
export function atomic(db, work) {
  return db.transaction(work).immediate()
}
