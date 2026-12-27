import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { BlobPreconditionFailedError, get, put } from '@vercel/blob'

const headers = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin'
}
const empty = (status, extra) => new Response(null, { status, headers: { ...headers, ...extra } })
const digestMatches = (input, expected) => {
  if (!/^[a-f0-9]{64}$/.test(expected)) return false
  const digest = createHash('sha256').update(input).digest()
  return timingSafeEqual(digest, Buffer.from(expected, 'hex'))
}

async function verifier(context) {
  const { id } = await context.params
  const [address, proof] = (process.env.JOURNAL_ACCESS || '').split('.')
  // The Blob SDK signs in with OIDC when a store ID is set, or else with the static token.
  const hasStorage = process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN
  if (!hasStorage || !/^[a-f0-9]{64}$/.test(id) || !digestMatches(id, address)) return null
  return proof
}

// Serve an isolated document without the site's analytics, navigation or chat scripts.
export async function GET(request, context) {
  if (!(await verifier(context))) return empty(404)
  const nonce = randomBytes(24).toString('base64')
  const html = await readFile(path.join(process.cwd(), 'src/app/p/[id]/journal.html'), 'utf8')
  return new Response(html.replaceAll('NONCE_VALUE', nonce), {
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'`
    }
  })
}

const directory = 'journal/' + process.env.JOURNAL_ACCESS?.split('.')[0]
const journal = directory + '/v1.bin'
const attempts = directory + '/attempts.json'
const read = (name) => get(name, { access: 'private', useCache: false })
const write = (name, bytes, etag) =>
  put(name, bytes, {
    access: 'private',
    addRandomSuffix: false,
    contentType: 'application/octet-stream',
    ...(etag ? { ifMatch: etag } : { allowOverwrite: false })
  })

const FREE_ATTEMPTS = 5
const BASE_LOCK_MS = 15 * 60_000
const MAX_LOCK_MS = 24 * 60 * 60_000

// Failures since the last correct passcode. Five are free, then every further
// one doubles the wait, so a six-digit code cannot be searched over time.
function lockedFor(failures) {
  if (failures.length < FREE_ATTEMPTS) return 0
  const wait = Math.min(BASE_LOCK_MS * 2 ** (failures.length - FREE_ATTEMPTS), MAX_LOCK_MS)
  return Math.max(0, failures.at(-1) + wait - Date.now())
}

// Persist the lockout across serverless instances. Failed concurrent writes fail closed.
async function authorize(request, expected) {
  const proof = request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
  if (!proof) return empty(401)
  const current = await read(attempts)
  const failures = current ? await new Response(current.stream).json() : []
  const locked = lockedFor(failures)
  if (locked) return empty(429, { 'Retry-After': String(Math.ceil(locked / 1000)) })
  // Reserve a slot before testing a credential, including simultaneous attempts.
  const slot = await write(attempts, JSON.stringify([...failures, Date.now()].slice(-20)), current?.blob.etag)
  if (!digestMatches(Buffer.from(proof, 'hex'), expected)) return empty(401)
  await write(attempts, '[]', slot.etag)
  return null
}

export async function POST(request, context) {
  const expected = await verifier(context)
  if (!expected) return empty(404)
  const origin = request.headers.get('origin')
  // Next can normalize loopback hosts to localhost in request.url.
  const protocol = process.env.VERCEL ? 'https:' : new URL(request.url).protocol
  const expectedOrigin = `${protocol}//${request.headers.get('host')}`
  if (origin !== expectedOrigin || request.headers.get('sec-fetch-site') === 'cross-site') return empty(403)
  try {
    const denied = await authorize(request, expected)
    if (denied) return denied
    if (request.headers.get('content-type') === 'application/octet-stream') {
      const length = Number(request.headers.get('content-length'))
      if (!Number.isSafeInteger(length) || length < 29 || length > 2_000_000) return empty(413)
      const revision = request.headers.get('if-match')
      if (!revision) return empty(428)
      const bytes = await request.arrayBuffer()
      if (bytes.byteLength !== length) return empty(400)
      const result = await write(journal, bytes, revision === 'new' ? undefined : revision)
      return Response.json({ revision: result.etag }, { headers })
    }
    const file = await read(journal)
    if (!file) return empty(204)
    return new Response(file.stream, {
      headers: { ...headers, 'Content-Type': 'application/octet-stream', 'X-Revision': file.blob.etag }
    })
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError || error?.message?.includes('already exists')) return empty(409)
    // The name only: storage messages can include the notebook's path.
    console.error('Notebook storage failed:', error?.name)
    return empty(503)
  }
}
