import test from 'node:test'
import assert from 'node:assert/strict'
import { validateChanges } from '../../server/services/preferences.js'
test('I1-09 C02 • bornes et champs autorisés', () => {
  const actor = { role: 'child' }
  for (const invalid of [
    {},
    { lineHeight: 1.49 },
    { fontPx: 17 },
    { spacingEm: 0 },
    { speechRate: 2 },
    { font: 'Arial' },
    { lineGuide: 2 },
    { fluencyAllowed: false },
  ])
    assert.throws(() => validateChanges(actor, invalid))
  validateChanges(actor, { fontPx: 18, lineHeight: 1.5, spacingEm: 0.05 })
})

test('I1-13 T01-a/c • voix fr-FR locale, arrêt et absence de voix', async (t) => {
  const elements = new Map()
  const events = new EventTarget()
  const voices = [
    { lang: 'fr-FR', localService: false },
    { lang: 'fr-FR', localService: true },
  ]
  const calls = []
  globalThis.document = {
    querySelector(id) {
      if (!elements.has(id)) elements.set(id, { setAttribute() {} })
      return elements.get(id)
    },
  }
  globalThis.window = {
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
    speechSynthesis: {
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      getVoices: () => voices,
      speak: (u) => calls.push(u),
      cancel: () => calls.push('stop'),
    },
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  const { speak, silence, watchLocalVoice } =
    await import('../../public/js/accessibility/speech.js')
  speak('Bonjour')
  speak('Mes réglages')
  silence()
  assert.deepEqual(
    calls.map((c) => c.text ?? c),
    ['stop', 'Bonjour', 'stop', 'Mes réglages', 'stop'],
  )
  assert.equal(calls[1].voice, voices[1])
  assert.equal(calls[1].lang, 'fr-FR')
  voices.pop()
  speak('Bonjour')
  assert.equal(calls.length, 6)
  assert.match(elements.get('#voice').textContent, /voix française locale/)
  // F04 • chargement tardif, retrait et nettoyage à la sortie de l’écran.
  const states = []
  const leave = watchLocalVoice((value) => states.push(value))
  const notify = () => events.dispatchEvent(new Event('voiceschanged'))
  notify()
  voices.push({ lang: 'fr-FR', localService: true })
  notify()
  voices.pop()
  notify()
  leave()
  notify()
  assert.deepEqual(states, [false, true, false])
})
