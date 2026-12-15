import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'

const temp = mkdtempSync(join(tmpdir(), 'storms-api-'))
process.env.STORMS_DATA_DIR = temp
const { inquiryHandler, dbPath } = await import('../server/inquiries.js')
const server = createServer(inquiryHandler())
let url
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  url = 'http://127.0.0.1:' + server.address().port + '/api/inquiries'
})
after(() => {
  server.close()
  rmSync(temp, { recursive: true, force: true })
})
const sample = { interest: 'General inquiries', name: 'Sample', reply: '@sample', message: "What's next?" }
const post = (values, headers = {}) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ ...sample, ...values }),
  })

test('stores a complete inquiry privately and rejects reads', async () => {
  const res = await post({ name: '  Sample  ' })
  assert.equal(res.status, 201)
  assert.deepEqual(await res.json(), { saved: true })
  const db = new DatabaseSync(dbPath, { readOnly: true })
  const row = db.prepare('SELECT interest,name,reply,message FROM inquiries').get()
  db.close()
  assert.deepEqual({ ...row }, sample)
  assert.equal((await fetch(url)).status, 405)
})
test('validates values, size and interest on the server', async () => {
  for (const values of [{ interest: 'other' }, { name: ' ' }, { reply: 23 }, { message: 'x'.repeat(2501) }]) {
    assert.equal((await post(values)).status, 400)
  }
  assert.equal((await post({ message: 'x'.repeat(18000) })).status, 413)
})
test('rejects cross-site and non-JSON posts', async () => {
  assert.equal((await post({}, { 'Sec-Fetch-Site': 'cross-site' })).status, 403)
  assert.equal((await post({}, { 'Content-Type': 'text/plain' })).status, 415)
})
test('limits bursts', async () => {
  const responses = await Promise.all(Array.from({ length: 11 }, () => post({ name: '' })))
  assert.equal(responses.at(-1).status, 429)
})
