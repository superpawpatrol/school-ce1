// Ne dévoiler l’explication qu’après le résultat terminal.
export function feedback(item) {
  const { evaluation } = JSON.parse(item.snapshot_json)
  if (item.result)
    return { result: item.result, explanation: evaluation.explanation }
  if (item.screen === 'hint') return { hint: evaluation.hint }
  return {}
}
