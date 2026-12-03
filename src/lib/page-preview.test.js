import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { assertAllowedUrl, isPrivateAddress, parseHtml } from './page-preview.js'

describe('isPrivateAddress', () => {
  it('blocks loopback, RFC1918, link-local, CGNAT, and multicast IPv4', () => {
    for (const ip of [
      '0.0.0.0',
      '10.0.0.1',
      '100.64.0.1',
      '127.0.0.1',
      '169.254.169.254',
      '172.16.0.1',
      '192.168.1.1',
      '224.0.0.1'
    ]) {
      assert.equal(isPrivateAddress(ip), true, `expected ${ip} to be private`)
    }
  })

  it('allows public IPv4 addresses', () => {
    for (const ip of ['1.1.1.1', '8.8.8.8', '93.184.216.34']) {
      assert.equal(isPrivateAddress(ip), false, `expected ${ip} to be public`)
    }
  })

  it('blocks private, embedded-IPv4, multicast, and special IPv6 addresses', () => {
    for (const ip of [
      '::',
      '::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '64:ff9b::7f00:1',
      'fc00::1',
      'fe80::1',
      'ff02::1',
      '2002:7f00:1::',
      '2001:db8::1'
    ]) {
      assert.equal(isPrivateAddress(ip), true, `expected ${ip} to be private`)
    }
  })

  it('allows public IPv6 addresses', () => {
    assert.equal(isPrivateAddress('2606:4700:4700::1111'), false)
  })
})

describe('assertAllowedUrl', () => {
  it('allows standard public http(s) URLs', () => {
    assert.doesNotThrow(() => assertAllowedUrl(new URL('https://example.com/article')))
    assert.doesNotThrow(() => assertAllowedUrl(new URL('http://example.com:80/')))
  })

  it('rejects non-http protocols, non-standard ports, credentials, and private IP literals', () => {
    for (const raw of [
      'file:///etc/passwd',
      'ftp://example.com/file',
      'https://example.com:8443/',
      'https://user:pass@example.com/',
      'http://127.0.0.1/',
      'http://169.254.169.254/latest/meta-data/',
      'http://[::ffff:127.0.0.1]/'
    ]) {
      assert.throws(() => assertAllowedUrl(new URL(raw)), `expected ${raw} to throw`)
    }
  })
})

describe('parseHtml', () => {
  it('extracts title, meta description, site name, and stripped excerpt', () => {
    const html = `
      <html>
        <head>
          <title>Build &amp; Ship</title>
          <meta name="description" content="A guide to shipping &#39;fast&#39;." />
          <meta property="og:site_name" content="Example" />
          <style>.hidden { display: none; }</style>
        </head>
        <body>
          <script>alert('x')</script>
          <h1>Hello</h1>
          <p>Clean body text.</p>
        </body>
      </html>
    `
    const result = parseHtml(html)

    assert.equal(result.title, 'Build & Ship')
    assert.equal(result.description, "A guide to shipping 'fast'.")
    assert.equal(result.siteName, 'Example')
    assert.equal(result.excerpt, 'Build & Ship Hello Clean body text.')
  })
})
