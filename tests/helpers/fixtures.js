import { createAdult } from '../../server/scripts/create-adult.js'
export const login = { adultId: 'test', code: '653801' }
export function adults(db) {
  createAdult(db, login.adultId, 'Test', login.code)
  createAdult(db, 'other', 'Autre', '104972')
}
