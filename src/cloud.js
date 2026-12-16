let revision = 0,
  busy = false,
  session = 0,
  notify = () => {},
  replace = () => {}
async function request(method, body) {
  const response = await fetch('/api/ledger', {
    method,
    mode: 'same-origin',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'X-DentFlow': '1', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const value = await response.json()
  if (!response.ok) {
    if (response.status === 401 && revision) location.replace('/')
    throw Error(value.error || 'network')
  }
  return value
}
function update(label) {
  cloud.label = label
  notify(label)
}
export const cloud = {
  label: 'Eşitlendi',
  async start(credentials) {
    if (credentials) await request('POST', credentials)
    const data = await request('GET')
    revision = data.revision
    return data.ledger
  },
  async logout() {
    await request('DELETE')
    location.replace('/')
  },
  listen(onStatus, onUpdate) {
    notify = onStatus
    replace = onUpdate
    const check = () => {
      if (!document.hidden && !document.querySelector('dialog[open]'))
        cloud.sync()
    }
    const timer = setInterval(check, 90000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
    }
  },
  async save(ledger) {
    if (busy) throw Error('busy')
    busy = true
    session++
    update('Kaydediliyor')
    try {
      const result = await request('PUT', { revision, ledger })
      revision = result.revision
      update('Eşitlendi')
    } catch (e) {
      update(e.message === 'conflict' ? 'Çakışma' : 'Gönderilmedi')
      throw e
    } finally {
      busy = false
    }
  },
  async sync() {
    if (busy) return
    const current = ++session
    update('Eşitleniyor')
    try {
      const data = await request('GET')
      if (current !== session) return
      if (data.revision !== revision) {
        if (document.querySelector('dialog form')) {
          update('Çakışma')
          return
        }
        revision = data.revision
        replace(data.ledger)
      }
      update('Eşitlendi')
    } catch {
      if (current === session) update('Çevrimdışı')
    }
  },
}
