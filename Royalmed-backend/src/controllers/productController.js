import { randomBytes } from 'node:crypto'
import { productFromRow } from '../models/productModel.js'
import { ApiError } from '../utils/ApiError.js'
import { parseProduct } from '../utils/validation.js'

export function createProductController({ database, realtime }) {
  function list(request, response) {
    const products = database.prepare('SELECT * FROM products ORDER BY created_at ASC, id ASC').all()
    return response.json(products.map(productFromRow))
  }

  function getById(request, response, next) {
    const product = productFromRow(database.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id))
    if (!product) return next(new ApiError(404, 'Mahsulot topilmadi.'))
    return response.json(product)
  }

  function create(request, response, next) {
    try {
      const product = parseProduct(request.body)
      const id = `rm-${randomBytes(5).toString('hex')}`
      const timestamp = new Date().toISOString()
      database.prepare(`
        INSERT INTO products (
          id, name, description, category, price, old_price, stock, popularity,
          badge, image, image_alt, color, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, product.name, product.description, product.category, product.price,
        product.oldPrice, product.stock, product.popularity, product.badge,
        product.image, product.imageAlt, product.color, timestamp, timestamp,
      )
      realtime.publishProductUpdate()
      return response.status(201).json(productFromRow(database.prepare('SELECT * FROM products WHERE id = ?').get(id)))
    } catch (error) {
      return next(error)
    }
  }

  function update(request, response, next) {
    try {
      const existing = productFromRow(database.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id))
      if (!existing) throw new ApiError(404, 'Mahsulot topilmadi.')
      const product = parseProduct(request.body, existing)
      database.prepare(`
        UPDATE products
        SET name = ?, description = ?, category = ?, price = ?, old_price = ?,
            stock = ?, popularity = ?, badge = ?, image = ?, image_alt = ?,
            color = ?, updated_at = ?
        WHERE id = ?
      `).run(
        product.name, product.description, product.category, product.price,
        product.oldPrice, product.stock, product.popularity, product.badge,
        product.image, product.imageAlt, product.color, new Date().toISOString(), request.params.id,
      )
      realtime.publishProductUpdate()
      return response.json(productFromRow(database.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id)))
    } catch (error) {
      return next(error)
    }
  }

  function remove(request, response, next) {
    try {
      const result = database.prepare('DELETE FROM products WHERE id = ?').run(request.params.id)
      if (!result.changes) throw new ApiError(404, 'Mahsulot topilmadi.')
      realtime.publishProductUpdate()
      return response.status(204).end()
    } catch (error) {
      return next(error)
    }
  }

  return { list, getById, create, update, remove }
}
