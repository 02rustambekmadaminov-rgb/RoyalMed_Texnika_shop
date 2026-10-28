import { Router } from 'express'

export function createAdminRoutes({ controller, requireAdmin }) {
  const router = Router()
  router.get('/dashboard', requireAdmin, controller.dashboard)
  return router
}
