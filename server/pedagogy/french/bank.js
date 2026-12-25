// Alterner les formats malgré un changement de palier en cours de séance.
export function selectReading(rows, seen, position) {
  const unused = rows.filter((row) => !seen.has(row.variant))
  const type = ['choice', 'multiChoice', 'text'][(position - 1) % 3]
  return (
    unused.find((row) => JSON.parse(row.spec_json).type === type) ??
    unused[0] ??
    rows[0]
  )
}
