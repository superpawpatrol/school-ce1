import { once } from 'node:events'
import { randomBytes, randomUUID } from 'node:crypto'
import { app } from '../../server/app.js'
import { database } from './database.js'
import { login, adults } from './fixtures.js'
export async function server(t) {
  const { db, file } = database(t)
  adults(db)
  return serveTestDatabase(t, db, file)
}

export async function serveTestDatabase(t, db, file, key = randomBytes(32)) {
  let time = 0
  const http = app({ db, key, now: () => time })
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  t.after(() => {
    http.closeAllConnections()
    http.close()
  })
  const origin = 'http://127.0.0.1:' + http.address().port
  let credentials = {}
  async function call(path, method = 'GET', body, headers = {}) {
    const response = await fetch(origin + '/api/' + path, {
      method,
      headers: {
        origin,
        'content-type': 'application/json',
        'idempotency-key': randomUUID(),
        ...credentials,
        ...headers,
      },
      body: JSON.stringify(body),
    })
    const data = response.status === 204 ? null : await response.json()
    const cookie = response.headers.get('set-cookie')
    if (cookie)
      credentials = {
        cookie: cookie.split(';')[0],
        'x-csrf-token': data?.csrf ?? '',
      }
    return { data, status: response.status, headers: response.headers }
  }
  return {
    db,
    file,
    origin,
    call,
    advance: (ms) => (time += ms),
    credentials: () => ({ ...credentials }),
    login: () => call('profiles/login', 'POST', login),
    create: async () =>
      (await call('profiles', 'POST', { firstName: 'Lina' })).data,
  }
}
