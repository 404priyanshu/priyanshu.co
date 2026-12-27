import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { beforeEach, describe, it } from 'node:test'

import { mock } from 'bun:test'

import { deriveAccess, derivePage, isNotebookCommand, normalizePhrase } from './notebook.js'

const PHRASE = 'test phrase for the notebook'
const PASSCODE = '493817'
const ORIGIN = 'http://localhost:3000'
const HTML = readFileSync(new URL('../app/p/[id]/journal.html', import.meta.url), 'utf8')

// An in-memory Blob store with the same conditional-write rules as the real one.
class BlobPreconditionFailedError extends Error {}
const blobs = new Map()
let version = 0
mock.module('@vercel/blob', () => ({
  BlobPreconditionFailedError,
  get: async (name) => {
    const blob = blobs.get(name)
    return blob ? { stream: new Response(blob.bytes).body, blob: { etag: blob.etag } } : null
  },
  put: async (name, body, { ifMatch, allowOverwrite }) => {
    const bytes = new Uint8Array(await new Response(body).arrayBuffer())
    const current = blobs.get(name)
    if (ifMatch && current?.etag !== ifMatch) throw new BlobPreconditionFailedError()
    if (!ifMatch && allowOverwrite === false && current) throw new Error('This blob already exists')
    const etag = `"${++version}"`
    blobs.set(name, { bytes, etag })
    return { etag }
  }
}))

const { id, secret } = await derivePage(PHRASE)
process.env.JOURNAL_ACCESS = await deriveAccess(PHRASE, PASSCODE)
process.env.BLOB_READ_WRITE_TOKEN = 'test'
const { GET, POST } = await import('../app/p/[id]/route.js')

// Run the page's own copy of the passcode step, not a second version of it.
const source = HTML.slice(HTML.indexOf('async function unlock('), HTML.indexOf('function request('))
const unlock = new Function('secret', 'endpoint', 'encoder', `${source}; return unlock`)(
  secret,
  `/p/${id}`,
  new TextEncoder()
)
const { proof } = await unlock(PASSCODE)
const wrongProof = '0'.repeat(64)

const context = (page = id) => ({ params: Promise.resolve({ id: page }) })
const post = (token, { headers, body, page } = {}) =>
  POST(
    new Request(`${ORIGIN}/p/${id}`, {
      method: 'POST',
      headers: { host: 'localhost:3000', origin: ORIGIN, authorization: `Bearer ${token}`, ...headers },
      body
    }),
    context(page)
  )
const save = (bytes, revision) =>
  post(proof, {
    body: bytes,
    headers: {
      'content-type': 'application/octet-stream',
      'content-length': String(bytes.length),
      ...(revision && { 'if-match': revision })
    }
  })

const attemptsPath = `journal/${process.env.JOURNAL_ACCESS.split('.')[0]}/attempts.json`
const setFailures = (count, lastAt) =>
  blobs.set(attemptsPath, { bytes: JSON.stringify(Array(count).fill(lastAt)), etag: `"${++version}"` })

describe('notebook phrase', () => {
  it('catches every single-line slash command, including a mistyped one', () => {
    for (const text of ['//open sesame', '/open sesame', '  // open sesame', '//open sesame\n'])
      assert.equal(isNotebookCommand(text), true, text)
  })

  it('leaves real questions alone', () => {
    for (const text of ['What did he build?', 'and/or', '// a comment\nconst a = 1', ''])
      assert.equal(isNotebookCommand(text), false, text)
  })

  it('ignores slashes, case and spacing', () => {
    assert.equal(normalizePhrase('//  Test   PHRASE '), 'test phrase')
  })

  it('does not expose a fast hash of the phrase in the address', () => {
    assert.match(id, /^[a-f0-9]{64}$/)
    assert.match(secret, /^[a-f0-9]{64}$/)
    assert.notEqual(id, createHash('sha512').update(PHRASE).digest('hex').slice(0, 64))
  })
})

describe('notebook page', () => {
  it('returns an empty 404 for any other address', async () => {
    const response = await GET(new Request(ORIGIN), context('0'.repeat(64)))
    assert.equal(response.status, 404)
    assert.equal(await response.text(), '')
  })

  it('needs a Blob credential, and accepts OIDC or the static token', async () => {
    const token = process.env.BLOB_READ_WRITE_TOKEN
    const status = async () => (await GET(new Request(ORIGIN), context())).status
    try {
      delete process.env.BLOB_READ_WRITE_TOKEN
      assert.equal(await status(), 404)
      process.env.BLOB_STORE_ID = 'store_test'
      assert.equal(await status(), 200)
    } finally {
      delete process.env.BLOB_STORE_ID
      process.env.BLOB_READ_WRITE_TOKEN = token
    }
    assert.equal(await status(), 200)
  })

  it('serves the document with a fresh nonce and no caching', async () => {
    const [first, second] = await Promise.all([1, 2].map(() => GET(new Request(ORIGIN), context())))
    const policy = first.headers.get('content-security-policy')
    assert.equal(first.status, 200)
    assert.equal(first.headers.get('cache-control'), 'private, no-store')
    assert.match(policy, /default-src 'none'/)
    assert.notEqual(policy, second.headers.get('content-security-policy'))
    assert.doesNotMatch(await first.text(), /NONCE_VALUE/)
  })
})

describe('notebook storage', () => {
  beforeEach(() => blobs.clear())

  it('accepts the passcode the setup script was given', async () => {
    assert.equal((await post(proof)).status, 204)
    assert.equal((await post((await unlock('111222')).proof)).status, 401)
  })

  it('rejects other origins, other addresses and missing credentials', async () => {
    assert.equal((await post(proof, { headers: { origin: 'https://evil.example' } })).status, 403)
    assert.equal((await post(proof, { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403)
    assert.equal((await post(proof, { page: '0'.repeat(64) })).status, 404)
    assert.equal((await post('short')).status, 401)
  })

  it('saves, reads back and refuses to overwrite a newer copy', async () => {
    const bytes = new Uint8Array(40).fill(7)
    const { revision } = await (await save(bytes, 'new')).json()
    const response = await post(proof)
    assert.equal(response.headers.get('x-revision'), revision)
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), bytes)
    assert.equal((await save(bytes, 'new')).status, 409)
    assert.equal((await save(bytes, revision)).status, 200)
    assert.equal((await save(bytes, revision)).status, 409)
  })

  it('refuses saves with no revision or a bad size', async () => {
    assert.equal((await save(new Uint8Array(40))).status, 428)
    assert.equal((await save(new Uint8Array(5), 'new')).status, 413)
    assert.equal((await save(new Uint8Array(2_000_001), 'new')).status, 413)
  })

  it('locks after five failures, even for the right passcode', async () => {
    for (let attempt = 0; attempt < 5; attempt++) assert.equal((await post(wrongProof)).status, 401)
    const response = await post(proof)
    assert.equal(response.status, 429)
    assert.ok(Number(response.headers.get('retry-after')) > 14 * 60)
  })

  it('doubles the wait for each later failure, up to a day', async () => {
    const minutesAgo = (minutes) => Date.now() - minutes * 60_000
    setFailures(6, minutesAgo(20))
    assert.equal((await post(proof)).status, 429)
    setFailures(6, minutesAgo(31))
    assert.equal((await post(proof)).status, 204)
    setFailures(20, minutesAgo(23 * 60))
    assert.equal((await post(proof)).status, 429)
    setFailures(20, minutesAgo(24 * 60 + 1))
    assert.equal((await post(proof)).status, 204)
  })

  it('clears the failures after a correct passcode', async () => {
    for (let attempt = 0; attempt < 4; attempt++) await post(wrongProof)
    assert.equal((await post(proof)).status, 204)
    for (let attempt = 0; attempt < 4; attempt++) assert.equal((await post(wrongProof)).status, 401)
  })

  it('does not let simultaneous guesses pass the limit', async () => {
    const statuses = await Promise.all(Array.from({ length: 20 }, () => post(wrongProof)))
    assert.ok(statuses.filter(({ status }) => status === 401).length <= 5)
  })
})
