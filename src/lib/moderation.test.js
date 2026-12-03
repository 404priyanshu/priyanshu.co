import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { decideModeration } from './moderation.js'

const makeAnswers = ({ spam = 0.05, fit = 0.9, choice = 'Frontend', confidence = 0.85 } = {}) => ({
  isSpam: { noul: spam },
  isFit: { noul: fit },
  collection: { choice, confidence }
})

describe('decideModeration', () => {
  it('accepts clean, high-fit pages and suggests a confident collection', () => {
    const result = decideModeration(makeAnswers(), { previewed: true, inputTokens: 120 })

    assert.equal(result.decision, 'accept')
    assert.equal(result.suggestedCollection, 'Frontend')
    assert.equal(result.previewed, true)
    assert.equal(result.inputTokens, 120)
  })

  it('rejects high-spam pages only when a preview was fetched', () => {
    const rejected = decideModeration(makeAnswers({ spam: 0.95, fit: 0.1 }), { previewed: true })
    const reviewed = decideModeration(makeAnswers({ spam: 0.95, fit: 0.1 }), { previewed: false })

    assert.equal(rejected.decision, 'reject')
    assert.equal(reviewed.decision, 'review')
  })

  it('flags borderline spam or low-fit pages for manual review', () => {
    const borderlineSpam = decideModeration(makeAnswers({ spam: 0.55, fit: 0.8 }), { previewed: true })
    const lowFit = decideModeration(makeAnswers({ spam: 0.1, fit: 0.2 }), { previewed: true })

    assert.equal(borderlineSpam.decision, 'review')
    assert.equal(lowFit.decision, 'review')
  })

  it('omits suggestedCollection when confidence is low or choice is none', () => {
    const lowConf = decideModeration(makeAnswers({ choice: 'Design', confidence: 0.4 }), { previewed: true })
    const noMatch = decideModeration(makeAnswers({ choice: 'none', confidence: 0.95 }), { previewed: true })

    assert.equal(lowConf.suggestedCollection, null)
    assert.equal(noMatch.suggestedCollection, null)
  })
})
