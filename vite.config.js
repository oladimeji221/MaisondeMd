import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'

function maisonAdminPersistencePlugin(envVars = {}) {
  return {
    name: 'maison-admin-persistence',
    configureServer(server) {
      server.middlewares.use('/api/verify-paystack', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', async () => {
          try {
            const secretKey = (envVars.PAYSTACK_SECRET_KEY || process.env.PAYSTACK_SECRET_KEY || '').trim()
            if (!secretKey) {
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  ok: true,
                  verified: false,
                  skipped: true,
                  message: 'PAYSTACK_SECRET_KEY not configured on server.'
                })
              )
              return
            }

            const { reference, expectedAmountNGN } = JSON.parse(body || '{}')
            if (!reference) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: false, error: 'Missing Paystack reference.' }))
              return
            }

            const upstream = await fetch(
              `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
              {
                method: 'GET',
                headers: {
                  Authorization: `Bearer ${secretKey}`,
                  'Content-Type': 'application/json'
                }
              }
            )
            const json = await upstream.json().catch(() => ({}))
            const tx = json.data
            const expectedKobo = Math.round(Number(expectedAmountNGN || 0) * 100)
            const isPaid = Boolean(upstream.ok && json.status && tx && tx.status === 'success')
            const amountMatches = !expectedKobo || (tx && Number(tx.amount) >= expectedKobo)

            res.setHeader('Content-Type', 'application/json')
            if (!isPaid || !amountMatches) {
              res.statusCode = 400
              res.end(
                JSON.stringify({
                  ok: false,
                  verified: false,
                  error: json.message || 'Paystack transaction verification failed.'
                })
              )
              return
            }

            res.end(
              JSON.stringify({
                ok: true,
                verified: true,
                reference: tx.reference,
                amountNGN: Number(tx.amount) / 100,
                paidAt: tx.paid_at,
                channel: tx.channel
              })
            )
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, verified: false, error: err.message }))
          }
        })
      })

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

export default defineConfig(({ mode }) => {
  const envVars = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue(), maisonAdminPersistencePlugin(envVars)],
    base: './',
    server: {
      port: 5173,
      host: true
    }
  }
})
