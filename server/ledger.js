import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  getDoc,
  doc,
  runTransaction,
} from 'firebase/firestore/lite'
import { seal, unseal, keyId } from './vault.js'
import { check } from '../src/data.js'

let connection
function connect() {
  if (!connection) {
    const projectId = process.env.FIREBASE_PROJECT_ID
    const apiKey = process.env.FIREBASE_API_KEY
    const secret = process.env.DENTFLOW_DATA_KEY
    if (!projectId || !apiKey || !secret || !/^[0-9a-f]{64}$/.test(secret))
      throw Error('config')
    const db = getFirestore(initializeApp({ apiKey, projectId }))
    connection = { db, ref: doc(db, 'dentflow', keyId(secret)), secret }
  }
  return connection
}
export async function load() {
  const { ref, secret } = connect()
  const snap = await getDoc(ref)
  if (!snap.exists()) throw Error('missing')
  const record = snap.data()
  return {
    revision: record.revision,
    ledger: check(await unseal(secret, record)),
  }
}
export async function save(revision, ledger) {
  const { db, ref, secret } = connect()
  const next = await seal(secret, ledger, revision + 1)
  await runTransaction(
    db,
    async (tx) => {
      const snap = await tx.get(ref)
      if (!snap.exists() || snap.data().revision !== revision)
        throw Error('conflict')
      tx.set(ref, next)
    },
    { maxAttempts: 2 },
  )
  return { revision: revision + 1 }
}
