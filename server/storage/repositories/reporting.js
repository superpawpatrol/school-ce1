// Périmètre vérifié par la route. Le journal et les preuves n’exposent jamais la correction privée.
export function attemptsFor(db, sessionId) {
  return db
    .prepare(
      `SELECT a.item_id AS itemId,e.version,a.ordinal,a.outcome,a.created_at AS at,a.feedback_key AS feedback
 FROM session_items i JOIN attempts a ON i.id=a.item_id JOIN exercises e ON i.exercise_id=e.id
 WHERE i.session_id=? ORDER BY i.position,a.ordinal`,
    )
    .all(sessionId)
}
export function history(db, sessionId) {
  return db
    .prepare('SELECT * FROM session_items WHERE session_id=? ORDER BY position')
    .all(sessionId)
    .map((row) => {
      const d = JSON.parse(row.decision_json)
      const { public: item, evaluation } = JSON.parse(row.snapshot_json)
      return {
        itemId: row.id,
        position: row.position,
        version: item.version,
        level: item.level,
        type: item.type,
        prompt: item.prompt,
        explanation: row.result ? evaluation.explanation : undefined,
        stimulus: item.stimulus,
        options: item.interaction.options,
        screen: row.screen,
        aid: row.aid,
        result: row.result,
        at: row.evaluated_at,
        observerId: row.observer_id,
        rubric: d?.rubric,
        criteria: d?.criteria,
        reason: d?.reason,
        eligible: d?.eligible,
        before: d?.before,
        after: d?.level,
        status: d?.status,
      }
    })
}
export function journal(db, params) {
  return db
    .prepare(
      `SELECT s.id,s.skill_id AS skillId,s.started_at AS startedAt,s.ended_at AS endedAt,s.mode,s.state,s.active_ms AS activeMs,s.timed_ms AS timedMs,s.timing
 FROM sessions s JOIN skills k ON k.id=s.skill_id
 WHERE s.profile_id=@profile AND (@domain IS NULL OR k.domain_id=@domain) AND (@skill IS NULL OR s.skill_id=@skill)
 AND s.started_at>=@from AND s.started_at<@to
 AND (@cursor IS NULL OR s.started_at<@stamp OR (s.started_at=@stamp AND s.id>@cursor))
 ORDER BY s.started_at DESC,s.id LIMIT @take`,
    )
    .all(params)
}
export function reports(db, params) {
  const skills = db
    .prepare(
      `SELECT id,domain_id AS domain,label,story FROM skills WHERE (@domain IS NULL OR domain_id=@domain) AND (@skill IS NULL OR id=@skill) ORDER BY domain_id,position`,
    )
    .all(params)
  const scope =
    ' FROM session_items i JOIN sessions s ON s.id=i.session_id WHERE s.profile_id=@profile AND i.skill_id=@id '
  const eligible = " json_extract(i.decision_json,'$.eligible')=1 "
  const last = db.prepare(
    'SELECT i.decision_json,i.evaluated_at' +
      scope +
      'AND ' +
      eligible +
      'ORDER BY i.evaluated_at DESC,i.rowid DESC LIMIT 1',
  )
  const counts = db.prepare(
    `SELECT coalesce(i.result,'pending') AS result,count(*) AS n` +
      scope +
      `
 AND (i.screen='pending' OR ` +
      eligible +
      `) AND coalesce(i.evaluated_at,s.started_at)>=@from AND coalesce(i.evaluated_at,s.started_at)<@to GROUP BY i.result`,
  )
  const proof = db.prepare(
    `SELECT i.id,i.session_id AS sessionId,i.evaluated_at AS at,i.aid,i.result` +
      scope +
      'AND i.id=@proof',
  )
  const repeated = db.prepare(
    'SELECT 1' +
      scope +
      "AND i.result IS NOT NULL AND i.result<>'audio_only' AND json_extract(i.decision_json,'$.reason')='excluded' LIMIT 1",
  )
  return skills.map((skill) => {
    const args = { ...params, id: skill.id }
    const latest = last.get(args)
    const d = latest ? JSON.parse(latest.decision_json) : null
    const evidence = d?.evidence ?? []
    const totals = { independent: 0, assisted: 0, review: 0, pending: 0 }
    for (const { result, n } of counts.all(args)) totals[result] = n
    return {
      ...skill,
      level: d?.level ?? 1,
      status: d?.status ?? 'unassessed',
      reason: d?.reason ?? 'unassessed',
      date: latest?.evaluated_at ?? null,
      evidence,
      proofs: evidence.map((id) => proof.get({ ...args, proof: id })),
      counts: totals,
      limitedVariants: Boolean(repeated.get(args)),
    }
  })
}
