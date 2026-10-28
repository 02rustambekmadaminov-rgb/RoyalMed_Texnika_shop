import { Router } from 'express'

export function createOrderRoutes({ controller, requireAdmin }) {
  const router = Router()
  router.get('/', requireAdmin, controller.list)
  router.post('/', controller.create)
  router.patch('/:id/status', requireAdmin, controller.updateStatus)
  return router
}
