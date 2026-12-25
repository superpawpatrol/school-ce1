import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { login } from '../helpers/fixtures.js'
test('I1-06 G07 • origine, jeton, cookie et révocation', async (t) => {
  const s = await server(t)
  assert.equal(
    (
      await s.call('profiles/login', 'POST', login, {
        origin: 'https://example.org',
      })
    ).status,
    403,
  )
  const result = await s.login()
  assert.equal(result.status, 200)
  assert.match(result.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
  assert.ok(!JSON.stringify(result.data).includes(login.code))
  const old = s.credentials()
  assert.equal(
    (
      await s.call(
        'profiles',
        'POST',
        { firstName: 'Ana' },
        { 'x-csrf-token': '' },
      )
    ).status,
    403,
  )
  assert.equal((await s.call('profiles/logout', 'POST')).status, 204)
  assert.equal((await s.call('profiles', 'GET', undefined, old)).status, 401)
})
test('I1-06 • cinq échecs, temporisation et expiration adulte', async (t) => {
  const s = await server(t)
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await s.call('profiles/login', 'POST', { ...login, code: '000001' }))
        .status,
      401,
    )
  assert.equal((await s.login()).status, 429)
  s.advance(900000)
  assert.equal((await s.login()).status, 200)
  s.advance(900000)
  assert.equal((await s.call('profiles')).status, 401)
})
test('I1-08 G01/G07 • homonymes, rôles, changement de profil', async (t) => {
  const s = await server(t)
  await s.login()
  const a = await s.create(),
    b = await s.create()
  assert.notEqual(a.id, b.id)
  assert.equal((await s.call('profiles')).data.items.length, 2)
  const other = await s.call('profiles/login', 'POST', {
    adultId: 'other',
    code: '104972',
  })
  assert.equal(other.status, 200)
  assert.deepEqual((await s.call('profiles')).data.items, [])
  assert.equal(
    (await s.call('profiles/' + a.id + '/select', 'POST')).status,
    404,
  )
  await s.login()
  const old = s.credentials()
  assert.equal(
    (
      await s.call('profiles/' + a.id, 'PATCH', {
        revision: 1,
        firstName: 'Léna',
      })
    ).status,
    200,
  )
  assert.equal(
    (await s.call('profiles/' + a.id + '/select', 'POST')).status,
    200,
  )
  assert.equal((await s.call('profiles', 'GET', undefined, old)).status, 401)
  assert.deepEqual(
    (await s.call('profiles')).data.items.map((p) => p.firstName),
    ['Léna'],
  )
  assert.equal(
    (await s.call('profiles', 'POST', { firstName: 'Autre' })).status,
    403,
  )
  assert.equal((await s.call('settings?profileId=' + b.id)).status, 404)
  s.advance(3600000)
  assert.equal((await s.call('profiles')).status, 401)
})
test('I1-07/08 • contrôle du périmètre avant la restitution du reçu', async (t) => {
  const s = await server(t)
  await s.login()
  const { id } = await s.create()
  const rename = () =>
    s.call(
      'profiles/' + id,
      'PATCH',
      { revision: 1, firstName: 'Eva' },
      { 'idempotency-key': 'edit' },
    )
  assert.equal((await rename()).status, 200)
  s.db.prepare('DELETE FROM supervision WHERE child_id=?').run(id)
  assert.equal((await rename()).status, 404)
})
test('G07-a/b • enseignant restreint, code erroné et ancien jeton', async (t) => {
  const s = await server(t)
  await s.login()
  const a = await s.create(),
    b = await s.create()
  s.db.prepare("UPDATE profiles SET role='teacher' WHERE id='other'").run()
  s.db
    .prepare("INSERT INTO supervision(adult_id,child_id) VALUES('other',?)")
    .run(a.id)
  await s.call('profiles/login', 'POST', { adultId: 'other', code: '104972' })
  const path = 'dashboard?profileId='
  assert.equal((await s.call(path + a.id)).status, 200)
  assert.equal((await s.call(path + b.id)).status, 404)
  const old = s.credentials()
  await s.call('profiles/' + a.id + '/select', 'POST')
  assert.equal((await s.call(path + a.id, 'GET', undefined, old)).status, 401)
  assert.equal(
    (
      await s.call('profiles/login', 'POST', {
        adultId: 'other',
        code: '999000',
      })
    ).status,
    401,
  )
  assert.equal((await s.call(path + a.id)).status, 403)
})
