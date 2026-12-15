import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
import { dbPath } from './inquiries.js'

if (existsSync(dbPath)) {
  const db = new DatabaseSync(dbPath, { readOnly: true })
  for (const row of db.prepare('SELECT * FROM inquiries ORDER BY id DESC').iterate()) {
    console.log(JSON.stringify(row, null, 2))
  }
  db.close()
} else console.log('No inquiries yet.')
