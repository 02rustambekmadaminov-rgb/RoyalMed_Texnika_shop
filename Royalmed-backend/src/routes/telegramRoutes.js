import { Router } from 'express'

export function createTelegramRoutes({ controller, requireAdmin }) {
  const router = Router()
  router.get('/groups', requireAdmin, controller.listGroups)
  router.post('/groups', requireAdmin, controller.saveGroup)
  router.delete('/groups/:id', requireAdmin, controller.removeGroup)
  router.post('/broadcast', requireAdmin, controller.broadcast)
  return router
}
