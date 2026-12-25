export function preferences(db, id) {
  const row = db
    .prepare(
      'SELECT profile_id AS profileId,font,font_px AS fontPx,line_height AS lineHeight,spacing_em AS spacingEm,line_guide AS lineGuide,reduced_motion AS reducedMotion,speech_rate AS speechRate,fluency_allowed AS fluencyAllowed,revision FROM accessibility_settings WHERE profile_id=?',
    )
    .get(id)
  for (const flag of ['lineGuide', 'reducedMotion', 'fluencyAllowed'])
    row[flag] = Boolean(row[flag])
  return row
}
export function save(db, row) {
  db.prepare(
    'UPDATE accessibility_settings SET font=?,font_px=?,line_height=?,spacing_em=?,line_guide=?,reduced_motion=?,speech_rate=?,fluency_allowed=?,revision=revision+1 WHERE profile_id=?',
  ).run(
    row.font,
    row.fontPx,
    row.lineHeight,
    row.spacingEm,
    +row.lineGuide,
    +row.reducedMotion,
    row.speechRate,
    +row.fluencyAllowed,
    row.profileId,
  )
}
