import { createHmac, timingSafeEqual } from 'node:crypto'
import { check } from '../src/data.js'
const lifetime = 30 * 24 * 3600
const cookieName = '__Host-dentflow'
function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const x = Buffer.from(a),
    y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}
function signed(expiry, key) {
  return (
    expiry +
    '.' +
    createHmac('sha256', key)
      .update('session:' + expiry)
      .digest('hex')
  )
}
function valid(request, key) {
  const raw = (request.headers.cookie || '')
    .split(';')
    .map((s) => s.trim())
    .find((c) => c.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1)
  if (!raw) return false
  const expires = Number(raw.split('.')[0])
  return expires > Date.now() && equal(raw, signed(expires, key))
}
function setSession(res, key) {
  const age = key ? lifetime : 0
  const session = key ? signed(Date.now() + age * 1000, key) : ''
  res.setHeader(
    'Set-Cookie',
    cookieName +
      '=' +
      session +
      '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=' +
      age,
  )
}

export function handler(store) {
  return async function endpoint(req, res) {
    function send(code, data) {
      res.statusCode = code
      res.end(JSON.stringify(data))
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'private, no-store, max-age=0')
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store')
    const key = process.env.DENTFLOW_ACCESS_KEY
    if (
      !/^[a-f0-9]{64}$/.test(key || '') ||
      key === process.env.DENTFLOW_DATA_KEY
    )
      return send(503, { error: 'config' })
    if (
      req.headers['x-dentflow'] !== '1' ||
      (req.headers['sec-fetch-site'] &&
        req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return send(403, { error: 'origin' })
    if (req.method === 'POST') {
      if (!equal(req.body?.access, key)) return send(401, { error: 'access' })
      setSession(res, key)
      return send(200, { ok: true })
    }
    if (req.method === 'DELETE') {
      setSession(res, null)
      return send(200, { ok: true })
    }
    if (!valid(req, key)) return send(401, { error: 'access' })
    try {
      if (req.method === 'GET') return send(200, await store.load())
      if (req.method !== 'PUT') return send(405, { error: 'method' })
      const { revision, ledger } = req.body || {}
      if (!Number.isSafeInteger(revision) || revision < 1 || revision >= 131072)
        return send(400, { error: 'revision' })
      let sanitized
      try {
        sanitized = check(JSON.stringify(ledger))
      } catch {
        return send(400, { error: 'invalid' })
      }
      return send(200, await store.save(revision, sanitized))
    } catch (e) {
      if (e.message === 'conflict') return send(409, { error: 'conflict' })
      if (e.message === 'full') return send(413, { error: 'full' })
      if (e.message === 'config') return send(503, { error: 'config' })
      return send(502, { error: 'storage' })
    }
  }
}
