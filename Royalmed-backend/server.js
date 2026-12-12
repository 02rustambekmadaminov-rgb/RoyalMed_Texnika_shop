import { createServer } from 'node:http'
import { createApp } from './app.js'
import { createDatabase } from './src/config/database.js'

const port = Number(process.env.PORT || 4000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT 1–65535 oralig‘idagi butun son bo‘lishi kerak.')
}

if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
  throw new Error('Serverni ishga tushirish uchun .env faylida ADMIN_USERNAME va ADMIN_PASSWORD belgilang.')
}

const database = createDatabase(process.env.DB_PATH)
const app = createApp({ database })
const server = createServer(app)

server.listen(port, () => {
  console.log(`Royal Med API http://localhost:${port} manzilida ishga tushdi.`)
})

const keepAliveUrl = process.env.RENDER_EXTERNAL_URL
  ? `${process.env.RENDER_EXTERNAL_URL.replace(/\/$/, '')}/api/health`
  : null
const keepAliveTimer = keepAliveUrl
  ? setInterval(() => {
      fetch(keepAliveUrl)
        .catch((error) => console.error('Render keep-alive so‘roviga xato:', error.message))
    }, 2 * 60 * 1000)
  : null

keepAliveTimer?.unref()

function shutdown() {
  keepAliveTimer && clearInterval(keepAliveTimer)
  server.close(() => {
    database.close()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
