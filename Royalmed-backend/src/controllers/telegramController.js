import { ApiError } from '../utils/ApiError.js'
import { cleanText } from '../utils/validation.js'

export function createTelegramController({ database, telegram }) {
  function listGroups(request, response) {
    const groups = database.prepare(`
      SELECT id, chat_id AS chatId, group_name AS groupName, is_active AS isActive
      FROM telegram_groups ORDER BY group_name
    `).all()
    return response.json(groups.map((group) => ({ ...group, isActive: Boolean(group.isActive) })))
  }

  function saveGroup(request, response, next) {
    try {
      const chatId = cleanText(request.body?.chatId, 'Telegram chat ID', { required: true, max: 100 })
      const groupName = cleanText(request.body?.groupName, 'Guruh nomi', { required: true, max: 120 })
      const createdAt = new Date().toISOString()
      const result = database.prepare(`
        INSERT INTO telegram_groups (chat_id, group_name, is_active, created_at)
        VALUES (?, ?, 1, ?)
        ON CONFLICT(chat_id) DO UPDATE SET group_name = excluded.group_name, is_active = 1
      `).run(chatId, groupName, createdAt)
      const group = database.prepare(`
        SELECT id, chat_id AS chatId, group_name AS groupName, is_active AS isActive
        FROM telegram_groups WHERE chat_id = ?
      `).get(chatId)
      return response.status(result.changes ? 201 : 200).json({ ...group, isActive: Boolean(group.isActive) })
    } catch (error) {
      return next(error)
    }
  }

  function removeGroup(request, response, next) {
    try {
      const result = database.prepare('DELETE FROM telegram_groups WHERE id = ?').run(Number(request.params.id))
      if (!result.changes) throw new ApiError(404, 'Telegram guruhi topilmadi.')
      return response.status(204).end()
    } catch (error) {
      return next(error)
    }
  }

  async function broadcast(request, response, next) {
    try {
      if (!telegram) throw new ApiError(503, 'Telegram bot tokeni sozlanmagan.')
      const text = cleanText(request.body?.text, 'Xabar', { required: true, max: 4096 })
      const imageUrl = request.body?.imageUrl ? cleanText(request.body.imageUrl, 'Rasm manzili', { max: 2048 }) : ''
      if (imageUrl) {
        try {
          const parsedUrl = new URL(imageUrl)
          if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') throw new Error('Invalid protocol')
        } catch {
          throw new ApiError(400, 'Rasm manzili http yoki https bilan boshlanishi kerak.')
        }
        if (text.length > 1024) throw new ApiError(400, 'Rasmli xabar matni 1024 belgidan oshmasligi kerak.')
      }

      const groups = database.prepare(`
        SELECT id, chat_id AS chatId, group_name AS groupName
        FROM telegram_groups WHERE is_active = 1 ORDER BY group_name
      `).all()
      const results = await Promise.all(groups.map(async (group) => {
        try {
          await telegram.broadcast(group.chatId, text, imageUrl)
          return { ...group, sent: true }
        } catch (error) {
          console.error(`Telegram guruhiga xabar yuborilmadi (${group.groupName}):`, error.message)
          return { ...group, sent: false, error: error.message }
        }
      }))
      return response.json({
        total: results.length,
        sent: results.filter((result) => result.sent).length,
        failed: results.filter((result) => !result.sent).length,
        results,
      })
    } catch (error) {
      return next(error)
    }
  }

  return { listGroups, saveGroup, removeGroup, broadcast }
}
