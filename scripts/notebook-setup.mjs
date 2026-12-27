// Computes JOURNAL_ACCESS from a phrase and passcode typed at hidden prompts.
// Run it in your own terminal: neither value is echoed, saved or sent anywhere.
import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'

import { deriveAccess, normalizePhrase } from '../src/lib/notebook.js'

const MIN_PHRASE_CHARS = 20
const MIN_PHRASE_WORDS = 4

if (!stdin.isTTY) {
  console.error('Run this in an interactive terminal, so that the phrase never lands in shell history or a file.')
  process.exit(1)
}

// readline echoes typed keys to its output, so give it one that drops them.
const silent = new Writable({ write: (chunk, encoding, done) => done() })
const prompts = createInterface({ input: stdin, output: silent, terminal: true, historySize: 0 })
prompts.on('SIGINT', () => {
  stdout.write('\n')
  process.exit(130)
})

async function askHidden(label) {
  stdout.write(label)
  const answer = await prompts.question('')
  stdout.write('\n')
  return answer
}

async function askTwice(label, problem) {
  while (true) {
    const value = await askHidden(`${label}: `)
    const reason = problem(value)
    if (reason) console.log(`  ${reason}`)
    else if ((await askHidden(`${label} again: `)) !== value) console.log('  They do not match. Try again.')
    else return value
  }
}

const phrase = await askTwice('Phrase, without the slashes', (value) => {
  const normalized = normalizePhrase(value)
  const words = new Set(normalized.split(' '))
  if (normalized.length < MIN_PHRASE_CHARS || words.size < MIN_PHRASE_WORDS)
    return `Use at least ${MIN_PHRASE_WORDS} different words and ${MIN_PHRASE_CHARS} characters. Random words work best.`
})
const passcode = await askTwice('Six-digit passcode', (value) => {
  if (!/^[0-9]{6}$/.test(value)) return 'Use exactly six digits.'
  if (new Set(value).size < 3 || '01234567890 09876543210'.includes(value)) return 'That passcode is too easy to guess.'
})
prompts.close()

console.log(`\nJOURNAL_ACCESS=${await deriveAccess(phrase, passcode)}\n`)
console.log('Set it as a Sensitive variable in Vercel, for Production only, then redeploy.')
console.log('Notes saved under another phrase or passcode do not carry over, and neither value can be recovered.')
