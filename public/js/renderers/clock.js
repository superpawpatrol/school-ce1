import { action } from '../components/controls.js'
import { node, viewport } from './diagram.js'
export function time(
  area,
  {
    stimulus: {
      kind,
      data: { angle, start },
    },
  },
) {
  const dial = node('div', '', 'dial'),
    read = kind === 'clock',
    duration = kind === 'duration'
  for (let i = 1; i <= 12; i++) {
    const label = node('span', i)
    label.style.left = 50 + 40 * Math.sin((i * Math.PI) / 6) + '%'
    label.style.top = 50 - 40 * Math.cos((i * Math.PI) / 6) + '%'
    dial.append(label)
  }
  const short = node('i'),
    long = node('i'),
    output = node('output'),
    controls = node('div', '', 'row')
  dial.append(short, long)
  area.append(viewport(dial, 'Horloge'), output, controls)
  let minutes = 0
  function paint() {
    const n = read ? angle * 2 : (start ?? 0) + minutes
    short.style.transform = 'rotate(' + n / 2 + 'deg)'
    long.style.transform = 'rotate(' + n * 6 + 'deg)'
    output.textContent =
      (duration ? 'Durée : ' : 'Ta réponse : ') +
      Math.floor(minutes / 60) +
      ' h ' +
      String(minutes % 60).padStart(2, '0')
  }
  for (const delta of [-60, -15, 15, 60])
    controls.append(
      action(
        (delta > 0 ? '+ ' : '− ') + (Math.abs(delta) === 60 ? '1 h' : '15 min'),
        () => {
          const next = minutes + delta
          if (duration && (next < 0 || next + start >= 1440))
            throw Error('Reste dans la même journée après le départ.')
          minutes = (next + 1440) % 1440
          paint()
        },
      ),
    )
  paint()
  return () => ({ minutes })
}
