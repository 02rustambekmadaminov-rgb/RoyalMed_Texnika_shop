import { ApiError } from './ApiError.js'

export function cleanText(value, field, { required = false, max = 5000 } = {}) {
  if (typeof value !== 'string') throw new ApiError(400, `${field} matn bo‘lishi kerak.`)
  const text = value.trim()
  if (required && !text) throw new ApiError(400, `${field} kiritilishi shart.`)
  if (text.length > max) throw new ApiError(400, `${field} juda uzun.`)
  return text
}

export function parseProduct(body, existing = null) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Mahsulot ma’lumotlari noto‘g‘ri.')
  }
  const name = cleanText(body.name, 'Mahsulot nomi', { required: true, max: 160 })
  const description = cleanText(body.description ?? '', 'Tavsif')
  const category = cleanText(body.category, 'Kategoriya', { required: true, max: 80 })
  const price = Number(body.price)
  const stock = Number(body.stock)
  const popularity = Number(body.popularity ?? existing?.popularity ?? 0)
  const oldPrice = body.oldPrice == null || body.oldPrice === '' ? null : Number(body.oldPrice)
  if (!Number.isFinite(price) || price <= 0) throw new ApiError(400, 'Mahsulot narxi 0 dan katta bo‘lishi kerak.')
  if (!Number.isSafeInteger(stock) || stock < 0) throw new ApiError(400, 'Ombordagi miqdor manfiy bo‘lmagan butun son bo‘lishi kerak.')
  if (!Number.isSafeInteger(popularity) || popularity < 0) throw new ApiError(400, 'Mashhurlik qiymati noto‘g‘ri.')
  if (oldPrice != null && (!Number.isFinite(oldPrice) || oldPrice < 0)) throw new ApiError(400, 'Eski narx noto‘g‘ri.')

  return {
    name,
    description,
    category,
    price,
    oldPrice,
    stock,
    popularity,
    badge: body.badge ? cleanText(body.badge, 'Belgi', { max: 80 }) : null,
    image: body.image ? cleanText(body.image, 'Rasm manzili', { max: 2048 }) : null,
    imageAlt: body.imageAlt ? cleanText(body.imageAlt, 'Rasm tavsifi', { max: 160 }) : name,
    color: body.color ? cleanText(body.color, 'Rang', { max: 40 }) : 'blue',
  }
}

export function validateCustomer(customer) {
  if (!customer || typeof customer !== 'object' || Array.isArray(customer)) {
    throw new ApiError(400, 'Mijoz ma’lumotlari noto‘g‘ri.')
  }
  const name = cleanText(customer.name, 'Ism-familiya', { required: true, max: 120 })
  const phone = cleanText(customer.phone, 'Telefon raqam', { required: true, max: 30 })
  if (name.length < 2) throw new ApiError(400, 'Ism-familiya kamida 2 ta belgidan iborat bo‘lsin.')
  if (!/^[+\d\s()-]{7,30}$/.test(phone)) throw new ApiError(400, 'Telefon raqam formatini tekshiring.')
  return {
    name,
    phone,
    address: cleanText(customer.address ?? '', 'Manzil', { max: 500 }),
    comment: cleanText(customer.comment ?? '', 'Izoh', { max: 1000 }),
  }
}
