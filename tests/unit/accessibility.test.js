import test from 'node:test'
import assert from 'node:assert/strict'

// Banc DOM minimal. Les mesures de lignes ont besoin du moteur de rendu réel.
function browser(t) {
  const elements = new Map()
  const handlers = {}
  const styles = new Map()
  function element() {
    const attrs = new Map()
    return {
      getAttribute: (name) => attrs.get(name),
      setAttribute: (name, value) => attrs.set(name, value),
      closest: (selector) => (selector === 'label' ? null : undefined),
    }
  }
  globalThis.document = {
    createElement: element,
    documentElement: { style: { setProperty: (k, v) => styles.set(k, v) } },
    body: { classList: { toggle() {} } },
    querySelector(id) {
      if (!elements.has(id)) elements.set(id, element())
      return elements.get(id)
    },
    addEventListener(type, fn) {
      handlers[type] = fn
    },
  }
  const voices = []
  const spoken = []
  globalThis.window = {
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
    speechSynthesis: {
      cancel() {},
      getVoices: () => voices,
      speak: (u) => spoken.push(u.text),
    },
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  return { voices, spoken, handlers, styles }
}

test('T01-a/c • refus sans voix locale, écoute sans activation du bilan et des missions', async (t) => {
  const { voices, spoken, handlers } = browser(t)
  const { setupSpeech } =
    await import('../../public/js/accessibility/speech.js')
  setupSpeech()
  const listen = document.querySelector('#listen')
  listen.onclick()
  assert.match(document.querySelector('#voice').textContent, /manque/)
  assert.equal(listen.getAttribute('aria-pressed'), 'false')
  voices.push({ lang: 'fr-FR', localService: true })
  const { action } = await import('../../public/js/components/controls.js')
  let launched = false
  const mission = action('À débloquer', () => {
    launched = true
  })
  mission.setAttribute('aria-disabled', 'true')
  await mission.onclick()
  assert.equal(launched, false)
  for (const [tag, control] of [
    ['button', mission],
    ['summary', document.createElement('summary')],
  ]) {
    control.innerText = tag === 'summary' ? 'Preuves' : 'À débloquer'
    listen.onclick()
    let prevented = false,
      stopped = false
    handlers.click({
      target: {
        closest: (selector) => (selector.includes(tag) ? control : null),
      },
      preventDefault() {
        prevented = true
      },
      stopImmediatePropagation() {
        stopped = true
      },
    })
    assert.ok(prevented && stopped)
    assert.equal(spoken.at(-1), control.innerText)
    assert.equal(listen.getAttribute('aria-pressed'), 'false')
  }
})

test('T01-d • deux polices locales dans les deux sens et taille de profil', async (t) => {
  const { styles } = browser(t)
  const { applySettings } =
    await import('../../public/js/accessibility/reading-guide.js')
  applySettings()
  assert.equal(styles.get('--font'), 'Lexend, Atkinson')
  applySettings({ font: 'Atkinson Hyperlegible', fontPx: 32 })
  assert.equal(styles.get('--font'), 'Atkinson, Lexend')
  assert.equal(styles.get('--size'), '32px')
})
