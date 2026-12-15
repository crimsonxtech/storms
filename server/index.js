import { createServer } from 'node:http'
import sirv from 'sirv'
import { inquiryHandler } from './inquiries.js'

const assets = sirv('dist', { etag: true })
const inquiries = inquiryHandler()
const port = Number(process.env.PORT || 3000)
createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'",
  )
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  inquiries(req, res, () => assets(req, res))
}).listen(port, process.env.HOST || '0.0.0.0', () => console.info('Storms of Sid listening on port', port))
