import express from 'express'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAdminController } from './src/controllers/adminController.js'
import { createAuthController } from './src/controllers/authController.js'
import { createEventsController } from './src/controllers/eventsController.js'
import { createOrderController } from './src/controllers/orderController.js'
import { createProductController } from './src/controllers/productController.js'
import { createTelegramController } from './src/controllers/telegramController.js'
import { cors } from './src/middleware/cors.js'
import { errorHandler, notFound } from './src/middleware/errorHandler.js'
import { requireAdmin as createRequireAdmin } from './src/middleware/requireAdmin.js'
import { createApiRoutes } from './src/routes/index.js'
import { createRealtimeService } from './src/services/realtimeService.js'
import { createTelegramService } from './src/services/telegramService.js'

export function createApp({
  database,
  frontendDirectory = resolve(fileURLToPath(new URL('..', import.meta.url)), 'RoyalMed-frontend', 'dist'),
  adminUsername = process.env.ADMIN_USERNAME,
  adminPassword = process.env.ADMIN_PASSWORD,
  telegramBotToken = process.env.TELEGRAM_BOT_TOKEN,
  telegramAdminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID,
  frontendOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
}) {
  if (!database) throw new TypeError('createApp uchun SQLite database berilishi kerak.')

  const sessions = new Map()
  const loginAttempts = new Map()
  const realtime = createRealtimeService()
  const telegram = telegramBotToken ? createTelegramService(telegramBotToken) : null
  const requireAdmin = createRequireAdmin(sessions)
  const controllers = {
    auth: createAuthController({ adminUsername, adminPassword, sessions, loginAttempts }),
    products: createProductController({ database, realtime }),
    orders: createOrderController({ database, realtime, telegram, telegramAdminChatId }),
    admin: createAdminController(database),
    telegram: createTelegramController({ database, telegram }),
    events: createEventsController(realtime),
  }

  const app = express()
  app.disable('x-powered-by')
  app.use(cors(frontendOrigins))
  app.use(express.json({ limit: '1mb' }))
  app.use('/api', createApiRoutes({ controllers, requireAdmin }))
  app.use(express.static(frontendDirectory))
  app.use((request, response, next) => {
    if (request.path.startsWith('/api/')) return next()
    return response.sendFile('index.html', { root: frontendDirectory }, (error) => {
      if (error) next(error)
    })
  })
  app.use(notFound)
  app.use(errorHandler)
  return app
}
