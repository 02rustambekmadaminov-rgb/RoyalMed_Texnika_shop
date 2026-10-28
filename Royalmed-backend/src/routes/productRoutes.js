import { Router } from 'express'

export function createProductRoutes({ controller, requireAdmin }) {
  const router = Router()
  router.get('/', controller.list)
  router.get('/:id', controller.getById)
  router.post('/', requireAdmin, controller.create)
  router.put('/:id', requireAdmin, controller.update)
  router.delete('/:id', requireAdmin, controller.remove)
  return router
}
