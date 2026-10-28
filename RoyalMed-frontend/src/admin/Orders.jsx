import { Fragment, useState } from 'react'

const orderStatuses = [
  { value: 'new', label: 'Yangi' },
  { value: 'confirmed', label: 'Tasdiqlangan' },
  { value: 'delivering', label: 'Yetkazilmoqda' },
  { value: 'completed', label: 'Yakunlangan' },
]

function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function formatDate(date) {
  return new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
}

function Orders({ onUpdateOrder, orders }) {
  const [expandedOrder, setExpandedOrder] = useState(null)

  return (
    <main className="admin-page">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">SAVDO VA BUYURTMALAR</span><h1>Buyurtmalar</h1><p>Mijoz buyurtmalarini ko‘ring va ularning holatini yangilang.</p></div>
        <span className="admin-order-count">{orders.length} ta buyurtma</span>
      </div>
      <section className="admin-card admin-products-card">
        {orders.length ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead><tr><th>Buyurtma</th><th>Mijoz</th><th>Mahsulotlar</th><th>Jami</th><th>Sana</th><th>Holati</th></tr></thead>
              <tbody>
                {[...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((order) => (
                  <Fragment key={order.id}>
                    <tr>
                      <td><button className="admin-order-id" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} type="button">{order.id}</button></td>
                      <td><strong>{order.customer.name}</strong><small className="admin-cell-subtitle">{order.customer.phone}</small></td>
                      <td><button className="admin-items-toggle" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} type="button">{order.items.length} xil, {order.items.reduce((sum, item) => sum + item.quantity, 0)} dona {expandedOrder === order.id ? '⌃' : '⌄'}</button></td>
                      <td><strong>{formatPrice(order.total)} so‘m</strong></td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td><select aria-label={`${order.id} holati`} className={`admin-order-status admin-order-status--${order.status}`} onChange={(event) => onUpdateOrder(order.id, event.target.value)} value={order.status}>{orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select></td>
                    </tr>
                    {expandedOrder === order.id && (
                      <tr className="admin-order-details-row">
                        <td className="admin-order-details" colSpan="6">
                          <strong>Manzil:</strong> {order.customer.address || 'Ko‘rsatilmagan'}
                          {order.customer.comment && <> <strong>Izoh:</strong> {order.customer.comment}</>}
                          <ul>{order.items.map((item) => <li key={item.id}>{item.name} — {item.quantity} dona × {formatPrice(item.price)} so‘m</li>)}</ul>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state"><span>▤</span><h2>Hozircha buyurtmalar yo‘q</h2><p>Mijozlar do‘kondan buyurtma berganda, ular shu yerda ko‘rinadi.</p></div>
        )}
      </section>
    </main>
  )
}

export default Orders
