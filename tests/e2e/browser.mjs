import { profiles, inspect } from './screens.mjs'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import binary from '@sparticuz/chromium'
import { server } from '../helpers/server.js'
import { login, solution } from '../helpers/fixtures.js'
import { insertChild } from '../../server/storage/repositories/profiles.js'

let browser
const sandbox = mkdtempSync(join(tmpdir(), 'school-ce1-browser-'))
process.env.TMPDIR = sandbox
test.before(async () => {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (await binary.executablePath()),
    args: ['--disable-gpu'],
  })
  console.log('Chromium', browser.version())
})
test.after(async () => {
  try {
    await browser?.close()
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})

// Une base, un profil et un contexte vierges par parcours. Seule la voix est simulée.
async function open(t, voice = true, prior = false) {
  const { db, origin } = await server(t)
  const { id } = insertChild(db, { id: login.adultId, role: 'parent' }, 'Lina')
  if (prior) {
    db.prepare(
      `INSERT INTO sessions(id,profile_id,skill_id,state,size,started_at,ended_at)
      SELECT id,?,id,'completed',5,'2026-01-01','2026-01-01'
      FROM skills WHERE domain_id='fr' AND position<=5`,
    ).run(id)
  }
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    locale: 'fr-FR',
  })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('requestfailed', (r) =>
    errors.push(r.url() + ' ' + r.failure()?.errorText),
  )
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === origin)
      return route.continue()
    errors.push('Requête externe interdite')
    return route.abort()
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [], 'Anomalies navigateur : ' + errors.join(', '))
  })
  await page.addInitScript((ready) => {
    const synth = new EventTarget()
    window.spoken = []
    window.setVoice = (value) => {
      ready = value
      synth.dispatchEvent(new Event('voiceschanged'))
    }
    synth.getVoices = () => [{ lang: 'fr-FR', localService: ready }]
    synth.cancel = () => {}
    synth.speak = (u) => {
      if (!u.voice.localService || u.lang !== 'fr-FR')
        throw Error('Voix interdite')
      window.spoken.push(u.text)
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth })
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text
      }
    }
  }, voice)
  const button = (name) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const tap = (name) => button(name).tap()
  const count = () => db.prepare('SELECT count(*) FROM attempts').pluck().get()
  await page.goto(origin)
  await page.locator('[name=adultId]').fill(login.adultId)
  await page.locator('[name=code]').fill(login.code)
  await tap('Se connecter')
  await tap('Ouvrir Lina')
  await button(/Français/).waitFor()
  return { page, button, tap, db, count }
}

test('T01-c G02-b • sans voix, reporter F04, terminer F05 et ouvrir F06', async (t) => {
  const { page, button, tap, db, count } = await open(t, false, true)
  await tap('Écouter un bouton')
  assert.match(await page.locator('#voice').innerText(), /manque/)
  await tap(/Français/)
  await tap(/coffre aux mots/)
  await tap(/Continuer avec Les voisins/)
  await tap('Commencer')
  for (let i = 1; i <= 5; i++) {
    await page
      .getByRole('heading', { name: 'Question ' + i + ' sur 5' })
      .waitFor()
    const item = db
      .prepare('SELECT id FROM session_items WHERE position=?')
      .pluck()
      .get(i)
    const { choice } = solution(db, item)
    await page.locator('.choices button[value="' + choice + '"]').tap()
    await tap('Vérifier')
    await tap(i === 5 ? 'Voir mon bilan' : 'Question suivante')
  }
  await tap('Mon carnet')
  await tap(/Français/)
  assert.equal(await button(/M ou N/).getAttribute('aria-disabled'), 'false')
  assert.equal(count(), 5)
  assert.equal(
    db
      .prepare(
        "SELECT count(*) FROM sessions WHERE skill_id='spelling.dictation'",
      )
      .pluck()
      .get(),
    0,
  )
  assert.deepEqual(await page.evaluate(() => window.spoken), [])
})

test('F04-a/b T01-c • voix tardive, réécoute, correction et reprise après rechargement', async (t) => {
  const { page, button, tap, count } = await open(t, false, true)
  await tap(/Français/)
  await tap(/coffre aux mots/)
  await tap('Vérifier la voix')
  await page.evaluate(() => window.setVoice(true))
  await tap('Commencer')
  await tap('Écouter la dictée')
  await tap('Écouter la dictée')
  const words = await page.evaluate(() => window.spoken)
  assert.equal(words.length, 2)
  assert.equal(words[0], words[1])
  assert.match(words[0], /école/i)
  assert.doesNotMatch(await page.locator('#panel').innerText(), /école/i)
  assert.equal(count(), 0)
  await page.locator('form input').fill('ecole')
  await tap('Vérifier')
  await page
    .getByText(/accent/i)
    .first()
    .waitFor()
  await tap('Pause')
  await button('Reprendre').waitFor()
  await page.reload()
  await tap('Retrouver mon défi')
  await tap('Reprendre')
  await button('Écouter la dictée').waitFor()
  assert.equal(count(), 1)
  await page.locator('form input').fill('école')
  await tap('Vérifier')
  await page
    .getByText(/voix française locale manque/)
    .first()
    .waitFor()
  assert.equal(count(), 1)
  await page.evaluate(() => window.setVoice(true))
  await tap('Vérifier')
  await tap('Question suivante')
  await tap('Écouter la dictée')
  assert.match(await page.evaluate(() => window.spoken.at(-1)), /chat/i)
  assert.equal(count(), 2)
})

test('G02-a T01-d • mission verrouillée, guidage, agrandissement et pause', async (t) => {
  const { page, button, tap, count } = await open(t)
  await tap(/Français/)
  const locked = page.locator('.missions [aria-disabled=true]').first()
  await tap('Écouter un bouton')
  await locked.press('Enter')
  assert.match(await page.evaluate(() => window.spoken.at(-1)), /débloquer/)
  await locked.press('Enter')
  await tap(/piste des indices/)
  await tap('Commencer')
  await tap('Guider ma lecture')
  await page.setViewportSize({ width: 320, height: 820 })
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--size', '32px'),
  )
  await tap('Ligne suivante')
  const anchor = () =>
    page.evaluate(() => sessionStorage.getItem('reading-position'))
  const saved = await anchor()
  assert.ok(saved && Number(saved.split(':')[1]) > 0)
  await page.setViewportSize({ width: 640, height: 820 })
  await page.evaluate(() => (document.body.style.zoom = '2'))
  await page.locator('.guided-lines').waitFor()
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  )
  assert.equal(await anchor(), saved)
  await tap('Pause')
  await tap('Reprendre')
  await button('Fermer le guide').waitFor()
  assert.equal(await anchor(), saved)
  assert.equal(count(), 0)
})

test('T01-a G10-a • écoute sans validation au rang 3 sur 6 puis bilan protégé', async (t) => {
  const { page, button, tap, db, count } = await open(t)
  await tap(/Mathématiques/)
  await tap(/train des nombres/)
  await page.locator('[name=size]').selectOption('6')
  assert.equal(await page.locator('[name=timed]').count(), 0)
  await tap('Commencer')
  for (let i = 1; i <= 6; i++) {
    await page
      .getByRole('heading', { name: 'Question ' + i + ' sur 6' })
      .waitFor()
    if (i === 3) {
      await tap('Écouter un bouton')
      await button('Vérifier').press('Enter')
      assert.equal(await page.evaluate(() => window.spoken.at(-1)), 'Vérifier')
      assert.equal(count(), 2)
      assert.equal(await page.locator('#title').innerText(), 'Question 3 sur 6')
    }
    const id = db
      .prepare('SELECT id FROM session_items WHERE position=?')
      .pluck()
      .get(i)
    const { choice, order } = solution(db, id)
    if (order) {
      for (const [index, token] of order.entries()) {
        await page
          .locator('.train')
          .first()
          .locator('button')
          .nth(Number(token.slice(1)))
          .tap()
        await page.locator('.train').last().locator('button').nth(index).tap()
      }
    } else await page.locator('.choices button[value="' + choice + '"]').tap()
    await tap('Vérifier')
    await tap(i === 6 ? 'Voir mon bilan' : 'Question suivante')
  }
  await tap('Mon carnet')
  assert.equal(count(), 6)
  await tap('Verrouiller')
  await page.locator('[name=adultId]').fill(login.adultId)
  await page.locator('[name=code]').fill(login.code)
  await tap('Se connecter')
  await tap('Bilan de Lina')
  const box = page.locator('details').first()
  await box.waitFor()
  const before = await box.getAttribute('open')
  await tap('Écouter un bouton')
  await box.locator('summary').first().press('Enter')
  assert.equal(await box.getAttribute('open'), before)
  assert.equal(
    await page.evaluate(() => window.spoken.at(-1)),
    await box.locator('summary').first().innerText(),
  )
})

test(
  'G07-b • verrouiller pendant le retour au carnet ne relance pas les récompenses',
  { timeout: 15000 },
  async (t) => {
    const { page, tap } = await open(t)
    await tap(/Mathématiques/)
    // Retarder la livraison d’une réponse réelle, sans inventer de contenu.
    const received = Promise.withResolvers()
    const release = Promise.withResolvers()
    let rewards = 0
    page.on('request', (req) => {
      if (new URL(req.url()).pathname === '/api/rewards') rewards++
    })
    await page.route(/\/api\/exercises\?.*domain=fr/, async (route) => {
      const response = await route.fetch()
      received.resolve()
      await release.promise
      await route.fulfill({ response })
    })
    try {
      await tap('Mon carnet')
      await received.promise
      await tap('Verrouiller')
      await page.locator('[name=adultId]').waitFor()
    } finally {
      release.resolve()
    }
    await page.waitForLoadState('networkidle')
    assert.equal(rewards, 0)
    assert.ok(await page.locator('[name=adultId]').isVisible())
  },
)

if (process.env.CE1_SCREEN_TESTS === '1') {
  for (const profile of profiles) {
    test('T01-d • projections à ' + profile.width + ' px', async (t) => {
      const metrics = await inspect(await open(t), profile)
      console.log('SCREEN ' + JSON.stringify(metrics))
    })
  }
}
