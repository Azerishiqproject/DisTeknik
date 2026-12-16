import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
function mac(secret, purpose, data) {
  return createHmac('sha256', secret)
    .update(purpose + '\0')
    .update(data)
    .digest()
}

// The public verifier alone cannot be used to check a password without the
// deployment's existing secret. Never send this secret to the browser.
async function passwordTag(secret, salt, email, password) {
  const key = await derive(JSON.stringify([email, password]), salt, 32, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  })
  return mac(secret, 'dentflow.admin.verifier.v1', key)
}

export async function makeVerifier(secret, email, password) {
  if (!/^[a-f0-9]{64}$/.test(secret || '') || !email || !password)
    throw Error('config')
  const salt = randomBytes(16).toString('hex')
  const tag = await passwordTag(
    secret,
    salt,
    email.trim().toLowerCase(),
    password,
  )
  return { salt, tag: tag.toString('hex') }
}

export function admin(secret, verifier) {
  if (!/^[a-f0-9]{64}$/.test(secret || '')) return null
  const { salt, tag } = verifier
  return {
    sessionKey: mac(secret, 'dentflow.admin.cookie.v1', tag),
    async matches(input) {
      const { email, password } = input || {}
      if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email ||
        !password ||
        email.length > 254 ||
        password.length > 512
      )
        return false
      const actual = await passwordTag(
        secret,
        salt,
        email.trim().toLowerCase(),
        password,
      )
      return timingSafeEqual(actual, Buffer.from(tag, 'hex'))
    },
  }
}
