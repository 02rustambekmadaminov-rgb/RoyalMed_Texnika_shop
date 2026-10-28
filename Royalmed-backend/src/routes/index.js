import { Router } from 'express'
import { createAdminRoutes } from './adminRoutes.js'
import { createAuthRoutes } from './authRoutes.js'
import { createEventsRoutes } from './eventsRoutes.js'
import healthRoutes from './healthRoutes.js'
import { createOrderRoutes } from './orderRoutes.js'
import { createProductRoutes } from './productRoutes.js'
import { createTelegramRoutes } from './telegramRoutes.js'

export function createApiRoutes({ controllers, requireAdmin }) {
  const router = Router()
  router.use('/health', healthRoutes)
  router.use('/auth', createAuthRoutes({ controller: controllers.auth, requireAdmin }))
  router.use('/products', createProductRoutes({ controller: controllers.products, requireAdmin }))
  router.use('/orders', createOrderRoutes({ controller: controllers.orders, requireAdmin }))
  router.use('/admin', createAdminRoutes({ controller: controllers.admin, requireAdmin }))
  router.use('/admin/telegram', createTelegramRoutes({ controller: controllers.telegram, requireAdmin }))
  router.use('/events', createEventsRoutes(controllers.events))
  return router
}
