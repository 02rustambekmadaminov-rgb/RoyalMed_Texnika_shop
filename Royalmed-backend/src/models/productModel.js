export function productFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    price: row.price,
    ...(row.old_price == null ? {} : { oldPrice: row.old_price }),
    stock: row.stock,
    popularity: row.popularity,
    ...(row.badge ? { badge: row.badge } : {}),
    ...(row.image ? { image: row.image } : {}),
    imageAlt: row.image_alt,
    color: row.color,
  }
}
