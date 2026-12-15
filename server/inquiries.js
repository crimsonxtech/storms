import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { interests } from '../src/interests.js'

export const directory = resolve(process.env.STORMS_DATA_DIR || '../.storms-data')
export const dbPath = resolve(directory, 'inquiries.sqlite')
const fields = { interest: 80, name: 100, reply: 200, message: 2500 }

function validated(body) {
  if (!body || typeof body !== 'object' || !Object.hasOwn(interests, body.interest)) return
  const row = {}
  for (const [key, max] of Object.entries(fields)) {
    const value = body[key]
    if (typeof value !== 'string' || !value.trim() || value.length > max || value.includes('\0')) return
    row[key] = value.trim()
  }
  return row
}

export function inquiryHandler() {
  const requests = new Map()
  let db
  return async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/inquiries') return next()
    function send(status) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ saved: status === 201 }))
    }
    if (req.method !== 'POST') return send(405)
    if (req.headers['sec-fetch-site'] === 'cross-site') return send(403)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415)
    const now = Date.now()
    const ip = req.socket.remoteAddress
    for (const [key, entry] of requests) if (entry.expires < now) requests.delete(key)
    const entry = requests.get(ip) || { expires: now + 60000, count: 0 }
    requests.set(ip, entry)
    if (++entry.count > 10) return send(429)
    let row
    try {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 16384) return send(413)
        chunks.push(chunk)
      }
      row = validated(JSON.parse(Buffer.concat(chunks).toString()))
    } catch {
      return send(400)
    }
    if (!row) return send(400)
    try {
      if (!db) {
        mkdirSync(directory, { recursive: true, mode: 0o700 })
        db = new DatabaseSync(dbPath)
        db.exec(`CREATE TABLE IF NOT EXISTS inquiries (
          id INTEGER PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          interest TEXT NOT NULL, name TEXT NOT NULL, reply TEXT NOT NULL, message TEXT NOT NULL
        )`)
      }
      db.prepare('INSERT INTO inquiries (interest,name,reply,message) VALUES (?,?,?,?)').run(
        row.interest,
        row.name,
        row.reply,
        row.message,
      )
      send(201)
    } catch (error) {
      console.error('Inquiry storage unavailable', error.code)
      send(503)
    }
  }
}
