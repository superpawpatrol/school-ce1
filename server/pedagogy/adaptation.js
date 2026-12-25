// G03 et G08. Les fenêtres sont bornées et persistées avec chaque décision.
export function decide(last, proof, eligible = true) {
  const before = last?.level ?? 1
  const base = {
    rule: 1,
    before,
    level: before,
    status: last?.status ?? 'unassessed',
    recent: last?.recent ?? [],
    window: last?.window ?? [],
    distinct: last?.distinct ?? [],
  }
  if (!eligible) return { ...base, eligible, reason: 'excluded' }
  const recent = [...base.recent, proof].slice(-3)
  const window = [...base.window, proof].slice(-5)
  // Une variante n'occupe qu'une place dans la fenêtre de difficulté.
  const distinct = [
    ...(last?.distinct ?? []).filter((p) => p.variant !== proof.variant),
    proof,
  ].slice(-3)
  const count = (arr, result) => arr.filter((p) => p.result === result).length
  const up = count(distinct, 'independent') === 3
  const down = count(distinct, 'review') >= 2
  const level = Math.max(1, Math.min(3, before + (up ? 1 : down ? -1 : 0)))
  const acquired =
    before === 3 &&
    window.length === 5 &&
    count(window, 'independent') >= 4 &&
    proof.result === 'independent' &&
    new Set(window.map((p) => p.session)).size >= 2 &&
    new Set(window.map((p) => p.variant)).size >= 3
  const status =
    count(recent, 'review') >= 2 ? 'review' : acquired ? 'acquired' : 'learning'
  return {
    ...base,
    eligible,
    status,
    recent,
    level,
    distinct: level === before ? distinct : [],
    window: level === before ? window : [],
    evidence: window.map((p) => p.id),
    reason: level > before ? 'advance' : level < before ? 'support' : status,
  }
}
