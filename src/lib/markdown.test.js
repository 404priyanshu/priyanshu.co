import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { getAllPosts, getPostBySlug } from './markdown.js'

describe('getPostBySlug', () => {
  it('loads a valid post by slug', () => {
    const post = getPostBySlug('bias-and-variance')

    assert.ok(post)
    assert.equal(post.slug, 'bias-and-variance')
    assert.ok(post.title)
    assert.ok(post.content.length > 0)
  })

  it('rejects path traversal and malformed slugs', () => {
    assert.equal(getPostBySlug('../../package.json'), null)
    assert.equal(getPostBySlug('../knowledge/profile'), null)
    assert.equal(getPostBySlug(''), null)
    assert.equal(getPostBySlug(null), null)
  })
})

describe('getAllPosts', () => {
  it('returns posts sorted newest first', () => {
    const posts = getAllPosts()

    assert.ok(posts.length > 0)
    for (let i = 1; i < posts.length; i++) {
      assert.ok(posts[i - 1].date >= posts[i].date)
    }
  })
})
