import test from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../helpers/database.js'
import { server } from '../helpers/server.js'
import { returning, finish } from '../helpers/fixtures.js'
import { publish } from '../../server/storage/repositories/catalog.js'
import { checkCoverage } from '../../server/pedagogy/french/bank.js'
import { grade } from '../../server/pedagogy/grading.js'
import grammar from '../../db/seed/french/grammar.json' with { type: 'json' }
import reading from '../../db/seed/french/reading.json' with { type: 'json' }
import spelling from '../../db/seed/french/spelling.json' with { type: 'json' }
import vocabulary from '../../db/seed/french/vocabulary.json' with { type: 'json' }
const all = [...reading, ...grammar, ...spelling, ...vocabulary]
const specs = (id) => all.filter((e) => e.skillId === id).map((e) => e.spec)
const answer = (q) => {
  const { expected } = q.evaluation
  const label = (id) => q.interaction.options.find((o) => o.id === id).label
  return ['order', 'multiChoice'].includes(q.type)
    ? expected.map(label)
    : q.type === 'choice'
      ? label(expected)
      : expected
}
const first = (id, n) => specs(id).slice(0, n).map(answer)
test('I4-01 • métadonnées, portée CP, variantes et couverture', (t) => {
  const { db } = database(t)
  const rows = db
    .prepare(
      "SELECT skill_id,level,count(DISTINCT variant) AS n FROM exercises WHERE published=1 AND source='bank' GROUP BY skill_id,level",
    )
    .all()
  assert.equal(rows.length, 29 * 3)
  assert.ok(rows.every((r) => r.n === 8))
  for (const change of [
    (s) => delete s.provenance,
    (s) => delete s.evaluation.hint,
    (s) => (s.provenance.scope = 'CP'),
    (s) => (s.interaction.options[0].label = s.interaction.options[1].label),
  ]) {
    const e = structuredClone(reading[0])
    change(e.spec)
    assert.throws(() => publish(db, e), /invalide|incomplet/)
  }
  assert.ok(
    specs('spelling.nasal').every(
      (q) => q.provenance.scope === 'CP' && q.provenance.page === 17,
    ),
  )
  assert.ok(specs('spelling.final').every((q) => q.provenance.scope === 'CE1'))
})
test('F01-a/b F02-a/b/c/d • unités graphiques, récits, information et consignes', () => {
  assert.equal(first('reading.sounds', 1)[0], 'eau')
  assert.equal(first('reading.sounds', 6)[5], 'ent')
  assert.equal(first('reading.pronoun', 1)[0], 'Lina')
  assert.equal(first('reading.inference', 1)[0], 'Il pleut')
  assert.match(specs('reading.inference')[0].evaluation.explanation, /suggère/)
  assert.deepEqual(first('reading.explicit', 2), ['La nuit', 'Plie la feuille'])
})
test('F04-a/b F05-a/b F06-a/b • accents, sons et graphies', () => {
  assert.deepEqual(first('spelling.dictation', 2), ['école', 'chat'])
  assert.deepEqual(
    first('spelling.sounds', 7).map((x) => x.split(' ').at(-1)),
    ['koala', 'soleil', 'soleil', 'gare', 'jupe', 'soleil', 'zèbre'],
  )
  assert.deepEqual(first('spelling.nasal', 4), ['m', 'm', 'm', 'n'])
  assert.equal(first('spelling.final', 1)[0], 't')
  for (const word of ['emmener', 'jambe', 'lampe', 'bonbon'])
    assert.ok(
      specs('spelling.nasal').some((q) =>
        q.evaluation.explanation.startsWith(word + ' '),
      ),
    )
})
test('F07-a F08-a/b F09-a • groupes, types, formes et six classes', () => {
  assert.deepEqual(first('grammar.parts', 3), [
    'Le petit chat',
    'regarde',
    'la lune',
  ])
  assert.deepEqual(first('grammar.types', 5), [
    'déclarative',
    'interrogative',
    'impérative',
    'impérative',
    ['négative', 'exclamative'],
  ])
  assert.deepEqual(first('grammar.classes', 6), [
    'nom propre',
    'verbe',
    'déterminant',
    'adjectif',
    'nom commun',
    'pronom personnel sujet',
  ])
})
test('F10-a/b F11-a/b/c • accords et 72 formes du premier palier', (t) => {
  assert.equal(first('grammar.nominal', 1)[0], 'les petites voisines')
  assert.equal(first('grammar.verbal', 1)[0], 'Les chattes jouent')
  const { db } = database(t)
  checkCoverage(grammar.filter((e) => e.level === 1))
  assert.throws(() =>
    checkCoverage(grammar.filter((e) => e.spec.evaluation.person !== 'nous')),
  )
  const row = structuredClone(
    grammar.find((e) => e.skillId === 'verbs.er.present'),
  )
  row.spec.evaluation.infinitive = 'aller'
  assert.throws(() => publish(db, row), /invalide/)
  for (const [family, index, forms] of [
    ['etre', 0, ['suis', 'étais', 'serai', 'ai été']],
    ['avoir', 0, ['ai', 'avais', 'aurai', 'ai eu']],
    ['er', 3, ['jouons', 'jouions', 'jouerons', 'avons joué']],
  ]) {
    assert.deepEqual(
      ['present', 'imperfect', 'future', 'past'].map(
        (time) => first('verbs.' + family + '.' + time, 6)[index],
      ),
      forms,
    )
  }
  const q = specs('verbs.er.past')[3]
  assert.equal(
    grade({ public: q, evaluation: q.evaluation }, { text: 'joué' }),
    false,
  )
})
test('F12-a/b F13-a/b • affixes, relations et inclusion', () => {
  assert.deepEqual(first('vocabulary.family', 2), ['farine', 'maisonnette'])
  assert.match(specs('vocabulary.family')[0].evaluation.explanation, /Re-.*Dé-/)
  assert.deepEqual(first('vocabulary.meaning', 3), [
    'véloce',
    'lent',
    ['animal', 'chien', 'caniche'],
  ])
})
test('I4-15 • défis de huit questions par objectif corrigé automatiquement', async (t) => {
  const s = await server(t),
    c = await returning(s)
  const catalog = await s.call('exercises?profileId=' + c.id + '&domain=fr')
  assert.equal(new Set(catalog.data.items.map((x) => x.story)).size, 13)
  for (const { skillId, story } of catalog.data.items) {
    if (story === 'F03') continue
    const result = await finish(s, c, skillId, 8)
    assert.equal(result.stars, 8)
    assert.equal(result.coinsGranted, 8)
  }
})
test('F04 • une deuxième séance courte donne accès aux mots suivants', async (t) => {
  const s = await server(t),
    c = await returning(s)
  let row = (await c.start('spelling.dictation')).data
  for (let i = 0; i < 5; i++) {
    const a = (await c.answer(row, { text: 'essai' })).data
    const b = (
      await c.answer({ ...row, revision: a.revision }, { text: 'essai' })
    ).data
    row = (
      await c.step(
        { ...row, revision: b.revision },
        i === 4 ? 'complete' : 'next',
      )
    ).data
  }
  const next = (await c.start('spelling.dictation')).data
  assert.match(
    (await s.call('exercises/' + next.itemId)).data.stimulus.spoken,
    /porte/,
  )
})
