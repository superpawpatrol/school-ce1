import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../helpers/server.js'
import { connect } from '../../server/storage/connection.js'
import { preferences } from '../../server/storage/repositories/settings.js'
test('I1-09 G01/G10 • réglages persistants et limites de rôle', async (t) => {
  const s = await server(t)
  await s.login()
  const { id: profileId } = await s.create()
  const get = async () => (await s.call('settings?profileId=' + profileId)).data
  const patch = (changes) =>
    s.call('settings', 'PATCH', { profileId, revision: 1, ...changes })
  assert.equal((await get()).fluencyAllowed, false)
  assert.equal((await patch({ fontPx: 17 })).status, 422)
  assert.equal((await patch({ unknown: true })).status, 422)
  assert.equal((await patch({ fluencyAllowed: true })).status, 200)
  assert.equal((await patch({ fontPx: 24 })).status, 409)
  await s.call('profiles/' + profileId + '/select', 'POST')
  assert.equal(
    (await patch({ revision: 2, lineGuide: true, fluencyAllowed: false }))
      .status,
    403,
  )
  assert.equal((await get()).lineGuide, false)
  const changes = {
    font: 'Atkinson Hyperlegible',
    fontPx: 24,
    lineGuide: true,
    lineHeight: 2,
    spacingEm: 0.1,
    speechRate: 0.75,
    reducedMotion: false,
  }
  assert.equal((await patch({ ...changes, revision: 2 })).status, 200)
  const expected = { ...changes, profileId, revision: 3, fluencyAllowed: true }
  assert.deepEqual(await get(), expected)
  s.db.close()
  const reopened = connect(s.file)
  try {
    assert.deepEqual(preferences(reopened, profileId), expected)
  } finally {
    reopened.close()
  }
})
