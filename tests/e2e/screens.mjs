import assert from 'node:assert/strict'
import { generate } from '../../server/pedagogy/math/registry.js'
import { snapshot } from '../../server/pedagogy/contracts.js'

// T01-d, C02 et C03. Rendre les projections publiques, jamais les corrigés.
function projections(db) {
  const rows = db
    .prepare(
      `SELECT e.*, s.story, s.domain_id FROM exercises e
    JOIN skills s ON s.id=e.skill_id WHERE e.published=1 ORDER BY e.id`,
    )
    .all()
  const items = []
  for (const row of rows) {
    const spec = JSON.parse(row.spec_json)
    const dynamic = row.source === 'generator'
    for (let position = 1; position <= (dynamic ? 8 : 1); position++) {
      const item = dynamic
        ? generate(spec, row.level, 19937 * position, position)
        : spec
      const id = row.id + '-' + position
      items.push({ ...snapshot(row, item, id, 'demo').public, position })
    }
  }
  assert.equal(new Set(items.map((x) => x.skillId)).size, 51)
  assert.equal(items.filter((x) => x.domain === 'math').length, 22 * 3 * 8)
  assert.equal(items.filter((x) => x.domain === 'fr').length, 696)
  return items
}

export const profiles = [
  { width: 320, fontPx: 32, font: 'Lexend', spacingEm: 0.12 },
  { width: 390, fontPx: 24, font: 'Atkinson Hyperlegible', lineGuide: true },
  { width: 768, fontPx: 18, font: 'Lexend', fallback: true, lineGuide: true },
  { width: 1280, fontPx: 20, font: 'Atkinson Hyperlegible', fallback: true },
]

export async function inspect({ page, db, count }, profile) {
  const items = projections(db)
  await page.setViewportSize({ width: profile.width, height: 844 })
  const measures = await page.evaluate(
    async ({ items, profile }) => {
      const { challenge } = await import('/js/views/challenge.js')
      const { applySettings } =
        await import('/js/accessibility/reading-guide.js')
      applySettings(profile)
      if (profile.fallback) {
        // Retirer la première police locale de la pile, sans panne réseau artificielle.
        const root = document.documentElement
        const fonts = root.style.getPropertyValue('--font').split(',')
        root.style.setProperty('--font', 'Indisponible,' + fonts[1])
      }
      const family = getComputedStyle(document.body)
        .fontFamily.split(',')
        [profile.fallback ? 1 : 0].trim()
      const loaded = await document.fonts.load('20px ' + family)
      if (!loaded.length) throw Error('Police absente : ' + family)
      await document.fonts.ready
      const panel = document.querySelector('#panel')
      const result = {
        width: innerWidth,
        family,
        minSize: Infinity,
        minLeading: Infinity,
        audio: 0,
      }
      const fetch = window.fetch
      try {
        for (const item of items) {
          window.fetch = async (path) => {
            if (path !== '/api/exercises/' + item.itemId)
              throw Error('Requête imprévue : ' + path)
            return Response.json(item)
          }
          await challenge(
            {
              id: 'demo',
              itemId: item.itemId,
              position: item.position,
              size: 8,
              mode: 'zen',
            },
            () => {},
          )
          const check = (ok, message) => {
            if (!ok)
              throw Error(item.itemId + ' · ' + innerWidth + ' px · ' + message)
          }
          check(panel.querySelectorAll('.audio').length === 1, 'consigne')
          check(
            panel.querySelectorAll('progress').length === 1 &&
              panel.querySelector('progress').value === item.position,
            'progression',
          )
          check(
            document.documentElement.scrollWidth <= innerWidth,
            'débordement horizontal',
          )
          if (item.story === 'M07') {
            const bands = panel.querySelectorAll('.fraction-pair .band')
            check(
              bands.length === 2 &&
                bands[0].offsetWidth === bands[1].offsetWidth,
              'unités différentes',
            )
            check(
              [...bands].every((b) => b.scrollWidth <= b.clientWidth),
              'marques hors bande',
            )
          }
          const before = window.spoken.length
          panel.querySelector('.audio').click()
          check(
            window.spoken.length === before + 1 &&
              window.spoken.at(-1).includes(item.prompt),
            'lecture',
          )
          result.audio++
          document.querySelector('#stop').click()
          for (const el of panel.querySelectorAll('*')) {
            if (
              !el.offsetHeight ||
              !(
                el.matches('input,select') ||
                [...el.childNodes].some(
                  (n) => n.nodeType === 3 && n.textContent.trim(),
                )
              )
            )
              continue
            const style = getComputedStyle(el)
            const size = parseFloat(style.fontSize)
            const leading = parseFloat(style.lineHeight) / size
            check(
              size >= profile.fontPx &&
                leading >= 1.4999 &&
                parseFloat(style.letterSpacing) > 0,
              el.tagName + ' typographie',
            )
            result.minSize = Math.min(result.minSize, size)
            result.minLeading = Math.min(result.minLeading, leading)
          }
        }
      } finally {
        window.fetch = fetch
      }
      result.minLeading = Number(result.minLeading.toFixed(3))
      return result
    },
    { items, profile },
  )
  assert.equal(measures.width, profile.width)
  assert.equal(
    measures.family,
    (profile.font === 'Lexend') !== !!profile.fallback ? 'Lexend' : 'Atkinson',
  )
  assert.equal(measures.audio, items.length)
  assert.equal(count(), 0)
  return measures
}
