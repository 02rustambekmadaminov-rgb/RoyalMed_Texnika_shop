import { randomBytes } from 'node:crypto'
import { orderFromRow } from '../models/orderModel.js'
import { productFromRow } from '../models/productModel.js'
import { ApiError } from '../utils/ApiError.js'
import { validateCustomer } from '../utils/validation.js'

const orderStatuses = new Set(['new', 'confirmed', 'delivering', 'completed'])

export function createOrderController({ database, realtime, telegram, telegramAdminChatId }) {
  function list(request, response) {
    const orders = database.prepare('SELECT * FROM orders ORDER BY created_at DESC').all()
    return response.json(orders.map(orderFromRow))
  }

  function create(request, response, next) {
    try {
      const customer = validateCustomer(request.body?.customer)
      const requestedItems = request.body?.items
      if (!Array.isArray(requestedItems) || requestedItems.length < 1 || requestedItems.length > 50) {
        throw new ApiError(400, 'Buyurtmada 1 dan 50 tagacha mahsulot bo‘lishi kerak.')
      }

      const quantities = new Map()
      for (const item of requestedItems) {
        if (!item || typeof item.id !== 'string' || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 9999) {
          throw new ApiError(400, 'Buyurtma mahsulotlari yoki miqdori noto‘g‘ri.')
        }
        quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity)
      }

      const orderId = `RM-${Date.now().toString().slice(-8)}-${randomBytes(2).toString('hex').toUpperCase()}`
      const createdAt = new Date().toISOString()
      const items = []
      let total = 0

      database.exec('BEGIN IMMEDIATE')
      try {
        for (const [productId, quantity] of quantities) {
          const product = productFromRow(database.prepare('SELECT * FROM products WHERE id = ?').get(productId))
          if (!product) throw new ApiError(404, `Mahsulot topilmadi: ${productId}.`)
          if (product.stock < quantity) throw new ApiError(409, `“${product.name}” mahsulotidan omborda ${product.stock} dona qoldi.`)
          items.push({ id: product.id, name: product.name, price: product.price, quantity })
          total += product.price * quantity
        }
        database.prepare(`
          INSERT INTO orders (id, customer_json, items_json, total, status, created_at)
          VALUES (?, ?, ?, ?, 'new', ?)
        `).run(orderId, JSON.stringify(customer), JSON.stringify(items), total, createdAt)
        const reduceStock = database.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?')
        for (const item of items) reduceStock.run(item.quantity, createdAt, item.id)
        database.exec('COMMIT')
      } catch (error) {
        database.exec('ROLLBACK')
        throw error
      }

      realtime.publishProductUpdate()
      const order = orderFromRow(database.prepare('SELECT * FROM orders WHERE id = ?').get(orderId))
      if (telegram && telegramAdminChatId) {
        telegram.sendOrderNotification(telegramAdminChatId, order)
          .catch((error) => console.error('Telegram admin xabari yuborilmadi:', error.message))
      }
      const products = database.prepare('SELECT * FROM products ORDER BY created_at ASC, id ASC').all().map(productFromRow)
      return response.status(201).json({ order, products })
    } catch (error) {
      return next(error)
    }
  }

  function updateStatus(request, response, next) {
    try {
      const status = request.body?.status
      if (!orderStatuses.has(status)) throw new ApiError(400, 'Buyurtma holati noto‘g‘ri.')
      const result = database.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, request.params.id)
      if (!result.changes) throw new ApiError(404, 'Buyurtma topilmadi.')
      return response.json(orderFromRow(database.prepare('SELECT * FROM orders WHERE id = ?').get(request.params.id)))
    } catch (error) {
      return next(error)
    }
  }

  return { list, create, updateStatus }
}
