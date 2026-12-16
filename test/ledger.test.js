import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { makeVerifier } from '../server/admin.js'
import { handler } from '../server/handler.js'
import { seal, unseal } from '../server/vault.js'
import { allocate, owed, sum } from '../src/data.js'
import { createDevServer } from '../dev.js'

test('Undated payments settle older jobs including special totals', () => {
  const ledger = [
    { doc: 'two', date: '2025-02', id: '2', qty: 3 },
    { doc: 'one', date: '2025-01', id: '1', qty: 2, price: 900 },
    { id: 'p', date: '', amount: 1010 },
  ]
  assert.equal(sum(ledger).balance, 790)
  const a = allocate(ledger)
  assert.equal(owed(a.byDoc.get('one')).open, 0)
  assert.equal(owed(a.byDoc.get('two')).partial, 190)
})
test('Vault encrypts records and rejects modified ciphertext', async () => {
  const key = randomBytes(32).toString('hex')
  const record = await seal(key, { test: 1 }, 1)
  assert.deepEqual(JSON.parse(await unseal(key, record)), { test: 1 })
  const prefix = record.payload.startsWith('A') ? 'B' : 'A'
  await assert.rejects(
    unseal(key, { ...record, payload: prefix + record.payload.slice(1) }),
  )
})
test('Session checks and optimistic concurrency', async (t) => {
  process.env.DENTFLOW_DATA_KEY = randomBytes(32).toString('hex')
  const login = {
    email: 'admin@example.test',
    password: randomBytes(16).toString('hex'),
  }
  const verifier = await makeVerifier(
    process.env.DENTFLOW_DATA_KEY,
    login.email,
    login.password,
  )
  const ledger = { version: 1, entries: [], doctors: [] }
  let revision = 1
  const server = createDevServer(
    handler(
      {
        load: async () => ({ ledger, revision }),
        save: async (version) => {
          if (version !== revision) throw Error('conflict')
          return { revision: ++revision }
        },
      },
      verifier,
    ),
  )
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  t.after(() => server.close())
  let cookie = ''
  const call = (method, body, headers = {}) =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/ledger', {
      method,
      headers: {
        'X-DentFlow': '1',
        'Content-Type': 'application/json',
        cookie,
        ...headers,
      },
      body: body && JSON.stringify(body),
    })
  assert.equal((await call('GET')).status, 401)
  assert.equal((await call('PUT', { ledger, revision })).status, 401)
  assert.equal((await call('POST', { access: 'wrong' })).status, 401)
  assert.equal(
    (await call('POST', { access: process.env.DENTFLOW_DATA_KEY })).status,
    401,
  )
  assert.equal(
    (await call('POST', { ...login, password: 'wrong' })).status,
    401,
  )
  assert.equal(
    (await call('POST', { ...login, email: 'other@example.test' })).status,
    401,
  )
  const authenticated = await call('POST', login)
  assert.equal(authenticated.status, 200)
  assert.match(
    authenticated.headers.get('set-cookie'),
    /HttpOnly; Secure; SameSite=Strict/,
  )
  cookie = authenticated.headers.get('set-cookie').split(';')[0]
  assert.equal(
    (await call('GET', null, { 'sec-fetch-site': 'cross-site' })).status,
    403,
  )
  assert.equal((await call('GET')).status, 200)
  assert.equal((await call('PUT', { ledger: null, revision })).status, 400)
  assert.equal((await call('PUT', { ledger, revision })).status, 200)
  assert.equal((await call('PUT', { ledger, revision: 1 })).status, 409)
  assert.equal(revision, 2)
  for (let i = 0; i < 8; i++) assert.equal((await call('POST', {})).status, 401)
  assert.equal((await call('POST', {})).status, 429)
  const logout = await call('DELETE')
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/)
  process.env.DENTFLOW_DATA_KEY = randomBytes(32).toString('hex')
  assert.equal((await call('GET')).status, 401)
})
