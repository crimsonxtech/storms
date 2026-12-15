import { defineConfig } from 'vite'
import { inquiryHandler } from './server/inquiries.js'

function api(server) {
  server.middlewares.use(inquiryHandler())
}

export default defineConfig({
  plugins: [{ name: 'studio-inquiries', configureServer: api, configurePreviewServer: api }],
  server: { port: 3000 },
})
