import { reset } from './state.js'
// Une nouvelle tentative après coupure conserve la même clé, sans stocker les données du formulaire sur disque.
let pending
export async function api(path, method = 'GET', body) {
  const headers = {}
  const csrf = sessionStorage.getItem('csrf')
  if (csrf) headers['X-CSRF-Token'] = csrf
  if (body) headers['Content-Type'] = 'application/json'
  const mutation =
    method !== 'GET' &&
    !path.includes('login') &&
    !path.includes('logout') &&
    !path.includes('/select')
  if (body?.action === 'heartbeat')
    headers['Idempotency-Key'] = crypto.randomUUID()
  else if (mutation) {
    const intent = JSON.stringify([csrf, path, method, body])
    if (pending?.intent !== intent)
      pending = { intent, key: crypto.randomUUID() }
    headers['Idempotency-Key'] = pending.key
  }
  let response
  try {
    response = await fetch('/api/' + path, {
      method,
      headers,
      body: JSON.stringify(body),
    })
  } catch {
    throw Error('La connexion est interrompue. Réessaie dans un instant.')
  }
  if (response.status === 204) {
    pending = null
    return
  }
  const data = await response.json()
  if (!response.ok) {
    if (response.status === 401 && path !== 'profiles/login') {
      reset()
      location.reload()
    }
    throw Object.assign(Error(data.error.message), { status: response.status })
  }
  if ((mutation && body?.action !== 'heartbeat') || data.csrf) pending = null
  if (data.csrf) {
    sessionStorage.setItem('csrf', data.csrf)
    sessionStorage.setItem('role', data.role)
  }
  return data
}
