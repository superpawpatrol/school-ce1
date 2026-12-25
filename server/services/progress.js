import { decide } from '../pedagogy/adaptation.js'
export function current(db, profile, skill) {
  const last = db
    .prepare(
      'SELECT decision_json FROM session_items i JOIN sessions s ON i.session_id=s.id WHERE s.profile_id=? AND i.skill_id=? AND i.result IS NOT NULL ORDER BY i.evaluated_at DESC,i.rowid DESC LIMIT 1',
    )
    .get(profile, skill)
  return last ? JSON.parse(last.decision_json) : null
}
export function decision(db, s, item, result) {
  const last = current(db, s.profile_id, s.skill_id)
  const duplicate = db
    .prepare(
      "SELECT 1 FROM session_items WHERE session_id=? AND variant_key=? AND result IS NOT NULL AND json_extract(decision_json,'$.eligible')=1",
    )
    .get(s.id, item.variant_key)
  const proof = {
    id: item.id,
    session: s.id,
    variant: item.variant_key,
    result,
  }
  return decide(last, proof, !duplicate && result !== 'audio_only')
}
