import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
test('I1-04 • seule la racine publique est servie', async (t) => {
  const { origin } = await server(t)
  for (const path of [
    '/',
    '/js/main.js',
    '/assets/images/worlds/math.svg',
    '/assets/images/accessories/chapeau-bleu.svg',
    '/assets/fonts/Atkinson.woff2',
    '/assets/fonts/Lexend.woff2',
  ])
    assert.equal((await fetch(origin + path)).status, 200)
  for (const path of [
    '/data/school-ce1.sqlite',
    '/.env',
    '/db/seed/skills.json',
    '/../server/app.js',
    '/js/%2e%2e%2fserver/main.js',
    '/api/inconnue',
  ]) {
    const result = await fetch(origin + path)
    assert.equal(result.status, 404)
    assert.equal((await result.json()).error.code, 'NOT_FOUND')
  }
})
test('I1-04 • contrats du transport JSON', async (t) => {
  const { origin } = await server(t)
  const post = (body, type = 'application/json') =>
    fetch(origin + '/api/profiles/login', {
      method: 'POST',
      headers: { origin, 'content-type': type },
      body,
    })
  assert.equal((await post('{')).status, 400)
  assert.equal((await post('a', 'text/plain')).status, 415)
  assert.equal((await post('x'.repeat(65537))).status, 413)
})

test('I1-11 • contrastes des textes sur les fonds réellement déclarés', async () => {
  const { readFileSync } = await import('node:fs')
  const css = readFileSync(
    new URL('../../public/css/tokens.css', import.meta.url),
    'utf8',
  )
  const color = (name) =>
    css.match(new RegExp('--' + name + ':\\s*(#[0-9a-f]{6})'))[1]
  function luminance(hex) {
    const channels = hex
      .slice(1)
      .match(/../g)
      .map((pair) => Number.parseInt(pair, 16) / 255)
    const [r, g, b] = channels.map((c) =>
      c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
    )
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  for (const fg of [color('ink'), color('green')]) {
    for (const bg of [
      color('paper'),
      color('mint'),
      color('guide'),
      '#fffef9',
      '#fffcf6',
      '#ffdd91',
      '#ffedbb',
      '#fff1cf',
      '#c2e6d5',
    ]) {
      assert.ok(
        (luminance(bg) + 0.05) / (luminance(fg) + 0.05) >= 4.5,
        fg + ' sur ' + bg,
      )
    }
  }
})
