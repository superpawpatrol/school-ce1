import test from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../helpers/database.js'
import { totals } from '../../server/storage/repositories/rewards.js'
import { pay } from '../../server/services/rewards.js'
test('I2-12 • aucun gain hors séance complète', (t) => {
  const { db } = database(t)
  assert.deepEqual(totals(db, 'p'), {
    stars: 0,
    coins: 0,
    badges: [],
    badgeDetails: [],
  })
  assert.throws(
    () => pay(db, { id: 'x', profile_id: 'p', size: 5 }),
    /incomplet/,
  )
})
