import { getStockStatus } from '../data/products.js'

function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function formatDate(date) {
  return new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
}

function Dashboard({ onNavigate, orders, products }) {
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0)
  const lowStock = products.filter((product) => product.stock > 0 && product.stock < 5)
  const outOfStock = products.filter((product) => product.stock === 0)
  const revenue = orders.reduce((sum, order) => sum + order.total, 0)
  const latestOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  return (
    <main className="admin-page">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">UMUMIY KO‘RINISH</span><h1>Dashboard</h1><p>Royal Med do‘koningiz holati va kundalik ko‘rsatkichlari.</p></div>
        <button className="admin-primary-button" onClick={() => onNavigate('/admin/products')} type="button">＋ Mahsulot qo‘shish</button>
      </div>
      <section className="admin-stats" aria-label="Do‘kon ko‘rsatkichlari">
        <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--green">◈</span><div><span>Jami mahsulotlar</span><strong>{products.length}</strong><small>katalogda</small></div></article>
        <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--blue">▤</span><div><span>Jami buyurtmalar</span><strong>{orders.length}</strong><small>barcha buyurtmalar</small></div></article>
        <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--orange">⌁</span><div><span>Ombordagi jami</span><strong>{totalStock}</strong><small>dona mahsulot</small></div></article>
        <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--purple">₸</span><div><span>Buyurtmalar summasi</span><strong>{formatPrice(revenue)}</strong><small>so‘m</small></div></article>
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-card admin-stock-card">
          <div className="admin-card-heading"><div><h2>Ombor holati</h2><p>Mahsulotlar mavjudligi</p></div><button onClick={() => onNavigate('/admin/products')} type="button">Barchasi →</button></div>
          <div className="stock-summary">
            <div><i className="stock-dot stock-dot--available" /><span>Sotuvda mavjud</span><strong>{products.filter((product) => product.stock >= 5).length}</strong></div>
            <div><i className="stock-dot stock-dot--low" /><span>Kam qolgan</span><strong>{lowStock.length}</strong></div>
            <div><i className="stock-dot stock-dot--out" /><span>Tugagan</span><strong>{outOfStock.length}</strong></div>
          </div>
          <div className="admin-low-stock">
            <h3>Kam qolgan mahsulotlar</h3>
            {lowStock.length ? lowStock.slice(0, 4).map((product) => (
              <div className="admin-low-stock__item" key={product.id}>
                <span>{product.name}</span><b>{getStockStatus(product.stock).label}</b>
              </div>
            )) : <p className="admin-muted">Kam qolgan mahsulot yo‘q.</p>}
          </div>
        </article>
        <article className="admin-card">
          <div className="admin-card-heading"><div><h2>So‘nggi buyurtmalar</h2><p>Eng oxirgi kelib tushgan buyurtmalar</p></div><button onClick={() => onNavigate('/admin/orders')} type="button">Barchasi →</button></div>
          {latestOrders.length ? (
            <div className="admin-recent-orders">
              {latestOrders.map((order) => (
                <div className="admin-recent-order" key={order.id}>
                  <span className="admin-order-avatar">{order.customer.name.slice(0, 1).toUpperCase()}</span>
                  <div><strong>{order.customer.name}</strong><small>{formatDate(order.createdAt)}</small></div>
                  <b>{formatPrice(order.total)} so‘m</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-small"><span>▤</span><p>Hozircha buyurtmalar yo‘q.</p></div>
          )}
        </article>
      </section>
    </main>
  )
}

export default Dashboard
