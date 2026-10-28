import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from '../app.js'
import { createDatabase } from '../src/config/database.js'

const database = createDatabase(':memory:')
const app = createApp({
  database,
  adminUsername: 'test-admin',
  adminPassword: 'a-long-test-password',
})
let server
let baseUrl
let token

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  database.close()
})

async function request(path, { method = 'GET', body, authorization } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(authorization ? { authorization: `Bearer ${authorization}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  }
}

test('public product catalog is seeded and admin APIs require a login', async () => {
  const catalog = await request('/api/products')
  assert.equal(catalog.status, 200)
  assert.equal(catalog.body.length, 8)

  const privateOrders = await request('/api/orders')
  assert.equal(privateOrders.status, 401)

  const login = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'test-admin', password: 'a-long-test-password' },
  })
  assert.equal(login.status, 200)
  token = login.body.token
  assert.match(token, /^[\da-f]{64}$/)
})

test('product CRUD validates stock and returns updated product data', async () => {
  const created = await request('/api/products', {
    method: 'POST',
    authorization: token,
    body: { name: 'API test product', category: 'Diagnostika', price: 25000, stock: 7 },
  })
  assert.equal(created.status, 201)
  assert.equal(created.body.stock, 7)

  const updated = await request(`/api/products/${created.body.id}`, {
    method: 'PUT',
    authorization: token,
    body: { ...created.body, stock: 0 },
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.stock, 0)

  const invalid = await request('/api/products', {
    method: 'POST',
    authorization: token,
    body: { name: 'Invalid', category: 'Diagnostika', price: 25000, stock: -1 },
  })
  assert.equal(invalid.status, 400)

  const deleted = await request(`/api/products/${created.body.id}`, {
    method: 'DELETE',
    authorization: token,
  })
  assert.equal(deleted.status, 204)
})

test('open product event streams receive inventory changes', async () => {
  const stream = await fetch(`${baseUrl}/api/events`)
  assert.equal(stream.status, 200)
  assert.match(stream.headers.get('content-type'), /text\/event-stream/)
  const reader = stream.body.getReader()
  const initialEvent = await reader.read()
  assert.match(new TextDecoder().decode(initialEvent.value), /event: products/)

  const nextEvent = reader.read()
  const product = (await request('/api/products')).body.find((item) => item.id === 'rm-002')
  const updated = await request(`/api/products/${product.id}`, {
    method: 'PUT',
    authorization: token,
    body: { ...product, stock: product.stock - 1 },
  })
  assert.equal(updated.status, 200)
  const event = await Promise.race([
    nextEvent,
    new Promise((resolve) => setTimeout(() => resolve(null), 2000)),
  ])
  assert.ok(event?.value, 'inventory update should be broadcast to connected storefronts')
  assert.match(new TextDecoder().decode(event.value), /event: products/)
  await reader.cancel()
})

test('order validates server-side prices, reduces stock and rejects overselling', async () => {
  const beforeProducts = (await request('/api/products')).body
  const product = beforeProducts.find((item) => item.id === 'rm-001')
  const orderResponse = await request('/api/orders', {
    method: 'POST',
    body: {
      customer: { name: 'Test Buyer', phone: '+998 90 123 45 67', address: '', comment: '' },
      items: [{ id: product.id, quantity: 2, price: 1 }],
    },
  })

  assert.equal(orderResponse.status, 201)
  assert.equal(orderResponse.body.order.total, product.price * 2)
  assert.equal(orderResponse.body.order.items[0].price, product.price)
  assert.equal(orderResponse.body.products.find((item) => item.id === product.id).stock, product.stock - 2)

  const oversell = await request('/api/orders', {
    method: 'POST',
    body: {
      customer: { name: 'Test Buyer', phone: '+998 90 123 45 67' },
      items: [{ id: product.id, quantity: product.stock }],
    },
  })
  assert.equal(oversell.status, 409)

  const adminOrders = await request('/api/orders', { authorization: token })
  assert.equal(adminOrders.status, 200)
  assert.equal(adminOrders.body.length, 1)

  const status = await request(`/api/orders/${orderResponse.body.order.id}/status`, {
    method: 'PATCH',
    authorization: token,
    body: { status: 'confirmed' },
  })
  assert.equal(status.status, 200)
  assert.equal(status.body.status, 'confirmed')
})
