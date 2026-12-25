// I5-11 · Une référence de scénario relie une preuve à un critère, sans
// transformer une simulation en validation pédagogique ou physique.
import { run } from 'node:test'
import {
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from 'node:fs'
import { relative, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const read = (file) => readFileSync(file, 'utf8')
function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((x) => x.name !== 'node_modules')
    .flatMap((x) => {
      const path = join(dir, x.name)
      return x.isDirectory() ? filesIn(path) : [path]
    })
}
const final = process.argv.includes('--final')
const output = final ? 'tests/reports/lot-e.json' : 'tests/reports/lot-c.json'
process.env.CE1_SCREEN_TESTS = final ? '1' : '0'
mkdirSync('tests/reports', { recursive: true })
rmSync(output, { force: true })
const cases = new Map()
let story
for (const line of read('specs/02-functional-spec.md').split('\n')) {
  const heading = line.match(/^(?:#### |\*\*)([TFMG]\d\d) ·/)
  if (heading) story = heading[1]
  const row = line.match(/^\| ([a-d]|G08-d) \|/)
  if (!row) continue
  const id = row[1].length === 1 ? story + '-' + row[1] : row[1]
  assert.ok(!cases.has(id), 'Doublon ' + id)
  cases.set(id, { criterion: line.split('|').at(-2).trim(), tests: [] })
}
assert.equal(cases.size, 99)
for (const [, key, list, task] of read('specs/04-tasks.md').matchAll(
  /^\| ([TFMG]\d\d) \| (.+?) \| (I\d-\d\d) \|/gm,
)) {
  for (const id of list.split(', ')) {
    assert.ok(
      id.startsWith(key + '-') && cases.has(id) && !cases.get(id).task,
      id,
    )
    cases.get(id).task = task
  }
}
for (const line of read('tests/manual/accessibility.md').split('\n')) {
  if (!/^\| [TFMG]\d\d-[a-d] \|/.test(line)) continue
  const [, id, status, control, criterion] = line
    .split('|')
    .map((s) => s.trim())
  const entry = cases.get(id)
  assert.ok(
    entry && !entry.manual && entry.task && control.startsWith(entry.task),
    id,
  )
  assert.equal(entry.criterion, criterion, id)
  assert.ok(['Suite', 'Navigateur', 'Appareil requis'].includes(status), id)
  entry.manual = status
}
for (const [id, value] of cases) assert.ok(value.manual, id)

let revision = null,
  dirty = null
try {
  const git = (...args) =>
    execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  revision = git('rev-parse', 'HEAD')
  dirty = Boolean(git('status', '--porcelain'))
} catch {
  /* Copie sans .git : conserver l’empreinte des sources exécutées. */
}
const source = [
  'package.json',
  'package-lock.json',
  ...['db', 'public', 'server', 'tests', 'specs'].flatMap(filesIn),
]
  .filter((x) => !x.startsWith('tests/reports/'))
  .sort()
const digest = createHash('sha256')
for (const file of source)
  digest
    .update(file + '\0')
    .update(readFileSync(file))
    .update('\0')
const report = {
  revision,
  dirty,
  sha256: digest.digest('hex'),
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  chromium: null,
  results: [],
  screens: [],
  cases: Object.fromEntries(cases),
  reserve: 'AUD-A07',
}
const browser = 'tests/e2e/browser.mjs'
let failed = false
for (const files of [
  source.filter((p) => p.startsWith('tests/') && p.endsWith('.test.js')),
  [browser],
]) {
  for await (const { type, data } of run({ files })) {
    if (type === 'test:stdout' && data.message.startsWith('Chromium '))
      report.chromium = data.message.trim()
    if (type === 'test:stdout' && data.message.startsWith('SCREEN '))
      report.screens.push(JSON.parse(data.message.slice(7)))
    if (!['test:pass', 'test:fail'].includes(type)) continue
    const ok = type === 'test:pass' && !data.skip && !data.todo
    const proof = {
      file: relative(process.cwd(), data.file || 'tests'),
      line: data.line,
      name: data.name,
      ok,
    }
    if (!ok) {
      failed = true
      console.error(data.name, data.details.error ?? 'Test non exécuté')
    }
    const number = report.results.push(proof)
    proof.number = number
    for (const [, key, suffix] of data.name
      .split('•')[0]
      .matchAll(/([TFMG]\d\d)-([a-d](?:\/[a-d])*)/g)) {
      for (const part of suffix.split('/')) {
        const id = key + '-' + part
        assert.ok(cases.has(id), id)
        cases.get(id).tests.push(number)
      }
    }
  }
}
for (const [id, entry] of cases) {
  if (!entry.tests.length) {
    failed = true
    console.error('Sans preuve', id)
  }
}
for (const id of [
  'T01-a',
  'T01-c',
  'T01-d',
  'F04-a',
  'F04-b',
  'G02-a',
  'G02-b',
  'G07-b',
  'G10-a',
]) {
  if (
    !cases.get(id).tests.some((n) => report.results[n - 1].file === browser)
  ) {
    failed = true
    console.error('Preuve navigateur manquante', id)
  }
}
if (final) {
  const widths = report.screens.map((s) => s.width).sort((a, b) => a - b)
  if (widths.join(',') !== '320,390,768,1280') {
    failed = true
    console.error('Matrice de rendus incomplète', widths)
  }
  report.physicalChecks = [...cases]
    .filter(([, v]) => v.manual === 'Appareil requis')
    .map(([id]) => id)
  report.pending = ['AUD-A07', 'AUD-S03', 'AUD-F04', 'AUD-M03']
}
report.success = !failed && Boolean(report.chromium)
writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
console.log(
  report.chromium,
  report.results.filter((x) => x.ok).length,
  '/',
  report.results.length,
  'tests réussis,',
  cases.size,
  'cas examinés.',
  output,
)
if (!report.success) process.exitCode = 1
