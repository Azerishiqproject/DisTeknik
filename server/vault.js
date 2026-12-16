import { sha256 } from '@noble/hashes/sha256'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils'
const hexhash = (s) => bytesToHex(sha256(utf8ToBytes(s))).toUpperCase()
export const rounds = 131072
export const keyId = (secret) => hexhash('dentflow-path:' + secret)
export const locator = (secret) => hexhash(keyId(secret))
let checkpoints = [],
  source
export function proof(secret, revision) {
  const n = rounds - revision
  if (!Number.isInteger(n) || n < 0 || n > rounds) throw Error('revision')
  if (secret !== source) {
    source = secret
    checkpoints = [hexhash('dentflow-write:' + secret)]
  }
  const index = Math.floor(n / 512)
  while (checkpoints.length <= index) {
    let p = checkpoints.at(-1)
    for (let i = 0; i < 512; i++) p = hexhash(p)
    checkpoints.push(p)
  }
  let p = checkpoints[index]
  for (let i = 0; i < n % 512; i++) p = hexhash(p)
  return p
}
function cipher(secret) {
  return crypto.subtle.importKey(
    'raw',
    sha256(utf8ToBytes('dentflow-key:' + secret)),
    'AES-GCM',
    false,
    ['encrypt', 'decrypt'],
  )
}
function params(iv, revision) {
  return {
    name: 'AES-GCM',
    iv,
    additionalData: utf8ToBytes('DentFlow.v1.' + revision),
  }
}
function encode(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(s)
}
function decode(s) {
  return Uint8Array.from(atob(s), (x) => x.charCodeAt(0))
}
export async function seal(secret, data, revision) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = utf8ToBytes(JSON.stringify(data))
  const zipped = await new Response(
    new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip')),
  ).arrayBuffer()
  const payload = encode(
    new Uint8Array(
      await crypto.subtle.encrypt(
        params(iv, revision),
        await cipher(secret),
        zipped,
      ),
    ),
  )
  if (payload.length > 980000) throw Error('full')
  return { revision, proof: proof(secret, revision), iv: encode(iv), payload }
}
export async function unseal(secret, record) {
  const { revision, proof: signature, iv, payload } = record
  if (proof(secret, revision) !== signature) throw Error('invalid')
  const plain = await crypto.subtle.decrypt(
    params(decode(iv), revision),
    await cipher(secret),
    decode(payload),
  )
  return new Response(
    new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip')),
  ).text()
}
