import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { hashCode, nameOf } from '../services/identity.js'

export function createAdult(db, id, name, code) {
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(id)) throw Error('Identifiant invalide.')
  db.prepare(
    "INSERT INTO profiles(id,role,first_name,code_hash,created_at) VALUES(?,'parent',?,?,?)",
  ).run(id, nameOf(name), hashCode(code), new Date().toISOString())
}
export async function setupAdult(db) {
  if (
    db.prepare("SELECT 1 FROM profiles WHERE role!='child' AND enabled=1").get()
  )
    return
  if (!process.stdin.isTTY)
    throw Error('Ouvrez un terminal interactif pour créer le premier adulte.')
  let muted = false
  const output = new Writable({
    write(chunk, _, done) {
      if (!muted) process.stdout.write(chunk)
      done()
    },
  })
  const input = createInterface({
    input: process.stdin,
    output,
    terminal: true,
  })
  try {
    const id = (
      await input.question('Identifiant adulte (lettres, chiffres, _ ou -) : ')
    ).trim()
    const name = await input.question('Prénom de l’adulte : ')
    muted = true
    process.stdout.write('Code secret (6 à 12 chiffres, saisie masquée) : ')
    const code = await input.question('')
    process.stdout.write('\nConfirmez le code : ')
    if ((await input.question('')) !== code) throw Error('Les codes diffèrent.')
    createAdult(db, id, name, code)
  } finally {
    input.close()
    process.stdout.write('\n')
  }
}
