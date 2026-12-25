export function progress(area, s) {
  const meter = document.createElement('progress')
  meter.max = s.size
  meter.value = s.position
  meter.setAttribute('aria-label', 'Question ' + s.position + ' sur ' + s.size)
  area.prepend(meter)
}
