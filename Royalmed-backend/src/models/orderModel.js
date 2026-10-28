export function orderFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    customer: JSON.parse(row.customer_json),
    items: JSON.parse(row.items_json),
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
  }
}
