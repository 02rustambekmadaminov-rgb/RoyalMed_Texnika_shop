export function createAdminController(database) {
  function dashboard(request, response) {
    const productStats = database.prepare(`
      SELECT COUNT(*) AS product_count, COALESCE(SUM(stock), 0) AS total_stock,
        COALESCE(SUM(CASE WHEN stock >= 5 THEN 1 ELSE 0 END), 0) AS available_count,
        COALESCE(SUM(CASE WHEN stock BETWEEN 1 AND 4 THEN 1 ELSE 0 END), 0) AS low_count,
        COALESCE(SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END), 0) AS out_count
      FROM products
    `).get()
    const orderStats = database.prepare(`
      SELECT COUNT(*) AS order_count, COALESCE(SUM(total), 0) AS order_total FROM orders
    `).get()
    return response.json({ ...productStats, ...orderStats })
  }

  return { dashboard }
}
