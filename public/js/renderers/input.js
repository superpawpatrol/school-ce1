export function input(area, item) {
  const label = document.createElement('label')
  label.textContent = 'Ta réponse'
  const field = document.createElement('input')
  const number = item.type === 'integer'
  field.inputMode = number ? 'numeric' : 'text'
  field.autocomplete = 'off'
  field.spellcheck = false
  field.maxLength = number ? 4 : 100
  label.append(field)
  area.append(label)
  return () => {
    const value = field.value.trim()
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
