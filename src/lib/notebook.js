// Key derivation for the private notebook, shared by the Ask page, the setup
// script and the tests. journal.html is a standalone document and carries its
// own copy of the passcode step; notebook.test.js checks that the two agree.
const ITERATIONS = 600_000
const PHRASE_SALT = 'priyanshu.co/notebook/v2'

// sessionStorage key that carries the secret half to the notebook page.
export const NOTEBOOK_HANDOFF = 'notebook'

const encoder = new TextEncoder()
const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

async function stretch(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const params = { name: 'PBKDF2', hash: 'SHA-512', salt: encoder.encode(salt), iterations: ITERATIONS }
  return new Uint8Array(await crypto.subtle.deriveBits(params, key, 512))
}

// One line that starts with a slash. A single slash counts too, so that a typo
// does not send the phrase to the chat provider.
export const isNotebookCommand = (text) => /^\s*\/[^\r\n]*$/.test(text.trimEnd())

export const normalizePhrase = (text) =>
  text.normalize('NFKC').trim().replace(/^\/+/, '').trim().toLowerCase().replace(/\s+/g, ' ')

/**
 * Turns the phrase into the page address and a secret. The address reaches
 * server logs and browser history, so the derivation is slow on purpose: it
 * must not be a cheap way to test guesses of the phrase.
 */
export async function derivePage(phrase) {
  const hex = toHex(await stretch(normalizePhrase(phrase), PHRASE_SALT))
  return { id: hex.slice(0, 64), secret: hex.slice(64) }
}

/** The value of JOURNAL_ACCESS for a phrase and passcode. */
export async function deriveAccess(phrase, passcode) {
  const { id, secret } = await derivePage(phrase)
  const proof = (await stretch(secret + passcode, id)).subarray(0, 32)
  const digest = async (bytes) => toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
  return `${await digest(encoder.encode(id))}.${await digest(proof)}`
}
