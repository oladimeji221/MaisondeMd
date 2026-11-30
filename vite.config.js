import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'

function maisonAdminPersistencePlugin() {
  return {
    name: 'maison-admin-persistence',
    configureServer(server) {
      server.middlewares.use('/api/upload-image', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          try {
            const { filename, dataUrl } = JSON.parse(body)
            const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/)
            if (!matches) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid image dataUrl' }))
              return
            }
            const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1]
            const buffer = Buffer.from(matches[2], 'base64')
            const safeBase = (filename || 'upload')
              .replace(/\.[^/.]+$/, '')
              .replace(/[^a-zA-Z0-9_-]/g, '-')
              .toLowerCase()
            const finalName = `${safeBase}-${Date.now()}.${ext}`
            const uploadDir = path.resolve(process.cwd(), 'public/images/uploads')
            fs.mkdirSync(uploadDir, { recursive: true })
            fs.writeFileSync(path.join(uploadDir, finalName), buffer)

            const publicUrl = `/images/uploads/${finalName}`
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true, url: publicUrl }))
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })

      server.middlewares.use('/api/sanity-proxy', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', async () => {
          try {
            const { url, method = 'GET', token, payload } = JSON.parse(body)
            const headers = { 'Content-Type': 'application/json' }
            if (token) headers.Authorization = `Bearer ${token}`
            const upstream = await fetch(url, {
              method,
              headers,
              body: payload ? JSON.stringify(payload) : undefined
            })
            const text = await upstream.text()
            res.statusCode = upstream.status
            res.setHeader('Content-Type', 'application/json')
            res.end(text)
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })

      server.middlewares.use('/api/live-store', (req, res, next) => {
        const storeFile = path.resolve(process.cwd(), 'public/live-store.json')
        if (req.method === 'GET') {
          if (fs.existsSync(storeFile)) {
            res.setHeader('Content-Type', 'application/json')
            res.end(fs.readFileSync(storeFile, 'utf-8'))
          } else {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ exists: false }))
          }
          return
        }
        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', () => {
            try {
              fs.writeFileSync(storeFile, body, 'utf-8')
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true }))
            } catch (err) {
              res.statusCode = 500
              res.end(JSON.stringify({ error: err.message }))
            }
          })
          return
        }
        next()
      })
    }
  }
}

export default defineConfig({
  plugins: [vue(), maisonAdminPersistencePlugin()],
  base: './',
  server: {
    port: 5173,
    host: true
  }
})
