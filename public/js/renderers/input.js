import { action } from '../components/controls.js'
import { node, viewport } from './diagram.js'
export function input(area, item) {
  const label = document.createElement('label')
  label.textContent = 'Ta réponse'
  const field = document.createElement('input')
  const number = item.type === 'integer'
  field.inputMode = number ? 'numeric' : 'text'
  field.autocomplete = 'off'
  field.spellcheck = false
  field.maxLength = number ? 5 : 100
  label.append(field)
  area.append(label)
  return () => {
    const value = number
      ? field.value.trim().replace(/^(\d)[ \u00a0\u202f](\d{3})$/, '$1$2')
      : field.value.trim()
    if (!value || (number && !/^\d+$/.test(value))) {
      field.focus()
      throw Error(
        number
          ? 'Écris un nombre en chiffres.'
          : 'Écris ta réponse avant de vérifier.',
      )
    }
    return number ? { value: Number(value) } : { text: value }
  }
}
function digits(label, maxLength) {
  const field = node('input')
  field.inputMode = 'numeric'
  field.maxLength = maxLength
  field.setAttribute('aria-label', label)
  return field
}
export function columns(
  area,
  {
    stimulus: {
      data: { op },
    },
  },
) {
  const table = node('table', '', 'chart pose')
  table.innerHTML =
    '<thead><tr><th></th><th>C</th><th>D</th><th>U</th></tr></thead><tbody></tbody>'
  const rows = [
    'Échanges',
    'Premier nombre',
    'Deuxième nombre',
    'Résultat',
  ].map((name, i) => {
    const row = table.tBodies[0].insertRow()
    row.insertCell().textContent = ['↔', '', op, '='][i]
    return ['centaines', 'dizaines', 'unités'].map((unit) => {
      const field = digits(name + ' · ' + unit, i ? 1 : 2)
      row.insertCell().append(field)
      return field
    })
  })
  area.append(viewport(table, 'Calcul posé'))
  return () => {
    const values = rows.slice(1).map((row) => {
      if (row.every((f) => !f.value) || row.some((f) => !/^\d?$/.test(f.value)))
        throw Error('Complète chaque nombre avec des chiffres.')
      return row.map((f) => Number(f.value))
    })
    return { columns: values.slice(0, 2), result: Number(values[2].join('')) }
  }
}
export function steps(
  area,
  {
    stimulus: {
      data: { count, unit },
    },
  },
) {
  const first = digits('Première étape', 4),
    last = digits('Réponse', 4)
  const label = node('label', 'Réponse en ' + unit),
    part = node(
      'label',
      unit === 'cartes'
        ? 'Combien de cartes avant le don ?'
        : 'Combien de crayons dans les boîtes ?',
    )
  label.append(last)
  part.append(first)
  function valid(f) {
    if (!/^\d+$/.test(f.value)) throw Error('Écris un nombre en chiffres.')
  }
  if (count === 2) {
    area.classList.add('first-step')
    const next = action('Continuer', () => {
      valid(first)
      area.classList.remove('first-step')
      part.hidden = next.hidden = true
      label.hidden = back.hidden = false
      last.focus()
    })
    const back = action('Revoir la première étape', () => {
      area.classList.add('first-step')
      part.hidden = next.hidden = false
      label.hidden = back.hidden = true
      first.focus()
    })
    label.hidden = back.hidden = true
    area.append(part, next, back)
  }
  area.append(label)
  return () => {
    if (label.hidden) throw Error('Choisis Continuer pour passer à la suite.')
    valid(last)
    return {
      steps: count === 2 ? [+first.value, +last.value] : [+last.value],
      unit,
    }
  }
}
export function accents(area) {
  const field = area.querySelector('input')
  field.autocapitalize = 'none'
  field.setAttribute('autocorrect', 'off')
  const tray = node('div', '', 'row accents')
  for (const ch of 'éèêëàâîïôùûçœ')
    tray.append(
      action(ch, () => {
        if (field.value.length < field.maxLength)
          field.setRangeText(
            ch,
            field.selectionStart,
            field.selectionEnd,
            'end',
          )
        field.focus()
      }),
    )
  area.append(tray)
}
