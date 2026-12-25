import { missing, invalid } from '../errors.js'
import { child } from '../../storage/repositories/profiles.js'
import { session } from '../../storage/repositories/sessions.js'
import { catalog } from '../../services/catalog.js'
import { feedback } from '../../pedagogy/feedback.js'
export function exercises({ db, actor, url, path }) {
  const id = path.split('/')[3]
  if (id) {
    const item = db.prepare('SELECT * FROM session_items WHERE id=?').get(id)
    if (!item) missing()
    session(db, actor, item.session_id)
    return [
      200,
      {
        ...JSON.parse(item.snapshot_json).public,
        ...feedback(item),
        aid: item.aid,
      },
    ]
  }
  const profile = url.searchParams.get('profileId'),
    domain = url.searchParams.get('domain')
  if (!profile || !['math', 'fr'].includes(domain)) invalid()
  child(db, actor, profile)
  if (![null, 'true', 'false'].includes(url.searchParams.get('noLocalVoice')))
    invalid()
  const noLocalVoice = url.searchParams.get('noLocalVoice') === 'true'
  return [200, { items: catalog(db, profile, domain, noLocalVoice) }]
}
