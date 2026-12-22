import assert from 'node:assert/strict'
import test from 'node:test'
import { GET } from '../api/health.js'
import { POST } from '../api/contact.js'

test('health endpoint returns ok JSON', async () => {
  const res = await GET()
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
})

test('malformed contact form input is rejected with 400 JSON', async () => {
  for (const body of ['null', '[]', '{}', '{', '{"email": {}}']) {
    const res = await POST(
      new Request('https://example.test/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
    )
    assert.equal(res.status, 400)
    const json = await res.json()
    assert.equal(typeof json.error, 'string')
  }
})

test('oversized contact payloads return 413 JSON', async () => {
  const res = await POST(
    new Request('https://example.test/api/contact', {
      method: 'POST',
      body: 'x'.repeat(20_000),
    })
  )
  assert.equal(res.status, 413)
})

test('valid payload validates cleanly in demo mode when no email key is set', async () => {
  const res = await POST(
    new Request('https://example.test/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', email: 'a@b.co', message: 'Hello there' }),
    })
  )
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true, demo: true })
})
