import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { retrieve, suggestQuestions, tokenize } from './knowledge.js'

describe('tokenize', () => {
  it('normalizes dotted names, stems plurals, and drops stopwords', () => {
    assert.deepEqual(tokenize('What does he build with Next.js, llama.cpp, and Agents?'), [
      'build',
      'nextjs',
      'llamacpp',
      'agent'
    ])
  })

  it('keeps words ending in ss or is unstemmed', () => {
    assert.deepEqual(tokenize('Redis class access'), ['redis', 'class', 'access'])
  })
})

describe('retrieve', () => {
  it('includes pinned chunks alongside ranked matches', () => {
    const chunks = retrieve('How can I contact him?')
    const ids = chunks.map((chunk) => chunk.id)

    assert.ok(chunks.some((chunk) => chunk.pinned))
    assert.ok(ids.includes('contact#contact-details-and-links'))
  })

  it('keeps previous-turn context for pronoun follow-ups', () => {
    const chunks = retrieve('What stack did it use?', {
      context: 'Tell me about ClassVault'
    })
    const ids = chunks.map((chunk) => chunk.id)

    assert.ok(ids.includes('projects#classvault-notes-platform-for-college-students'))
  })

  it('falls back to context when the follow-up has only stopwords', () => {
    const chunks = retrieve('Tell me more about it', {
      context: 'Tell me about ClassVault'
    })
    const ranked = chunks.filter((chunk) => !chunk.pinned)

    assert.equal(ranked[0]?.id, 'projects#classvault-notes-platform-for-college-students')
  })

  it('drops stale context when the visitor switches to a new topic', () => {
    const chunks = retrieve('How can I contact him?', {
      context: 'Tell me about ClassVault'
    })
    const ids = chunks.map((chunk) => chunk.id)

    assert.ok(ids.includes('contact#contact-details-and-links'))
    assert.ok(!ids.includes('projects#classvault-notes-platform-for-college-students'))
  })
})

describe('suggestQuestions', () => {
  it('skips already-asked questions and respects the limit', () => {
    const chunks = retrieve('How can I contact him?')
    const suggestions = suggestQuestions(chunks, {
      asked: ['How can I contact him?'],
      limit: 3
    })

    assert.ok(suggestions.length <= 3)
    assert.ok(!suggestions.some((question) => question.toLowerCase().includes('how can i contact him')))
  })
})
