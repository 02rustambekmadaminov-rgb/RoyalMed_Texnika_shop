import { Router } from 'express'

export function createAuthRoutes({ controller, requireAdmin }) {
  const router = Router()
  router.post('/login', controller.login)
  router.post('/logout', requireAdmin, controller.logout)
  return router
}
