import ProductCard from '../components/ProductCard.jsx'
import { getStockStatus } from '../data/products.js'

function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function Product({ cart, onAddToCart, onNavigate, onUpdateCart, product, products, quantity }) {
  const stockStatus = getStockStatus(product.stock)
  const relatedProducts = products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 3)

  function addProduct() {
    onAddToCart(product)
  }

  return (
      <main className="product-page section-wrap">
        <nav className="breadcrumbs" aria-label="Sahifa yo‘li">
          <button onClick={() => onNavigate('/')} type="button">Bosh sahifa</button>
          <span>/</span>
          <button onClick={() => onNavigate('/products')} type="button">Mahsulotlar</button>
          <span>/</span>
          <span>{product.name}</span>
        </nav>
        <section className="product-detail">
          <div className={`product-detail__visual product-card__image--${product.color}`}>
            <img src={product.image || undefined} alt={product.imageAlt} />
            {product.badge && <span className="product-badge">{product.badge}</span>}
          </div>
          <div className="product-detail__content">
            <span className="eyebrow">{product.category.toLocaleUpperCase()}</span>
            <h1>{product.name}</h1>
            <div className="detail-rating"><span>★★★★★</span> 4.9 <i>·</i> 24 ta sharh</div>
            <p className="product-detail__description">{product.description}. Kundalik foydalanish uchun ishonchli va qulay tibbiy uskuna. Royal Med mutaxassislari mahsulotni tanlash va undan foydalanish bo‘yicha maslahat beradi.</p>
            <div className={`stock-status stock-status--${stockStatus.type}`}><i />{stockStatus.label}</div>
            <div className="product-detail__price">
              <strong>{formatPrice(product.price)} <small>so‘m</small></strong>
              {product.oldPrice && <del>{formatPrice(product.oldPrice)} so‘m</del>}
            </div>
            <div className="product-detail__actions">
              {quantity > 0 ? (
                <div className="product-quantity-control product-quantity-control--detail" aria-label={`${product.name} miqdori`}>
                  <button onClick={() => onUpdateCart(product.id, quantity - 1)} type="button" aria-label="Mahsulot sonini kamaytirish">−</button>
                  <span>{quantity}</span>
                  <button disabled={quantity >= product.stock} onClick={addProduct} type="button" aria-label="Mahsulot sonini oshirish">+</button>
                </div>
              ) : (
                <button className="button button--primary" disabled={!product.stock} onClick={addProduct} type="button">
                  Savatga qo‘shish <span>＋</span>
                </button>
              )}
              <a className="button button--outline" href="tel:+998712000707">☎ <span>Buyurtma bo‘yicha maslahat</span></a>
            </div>
            <div className="detail-perks">
              <div><span>✓</span> Sertifikatlangan mahsulot</div>
              <div><span>⌁</span> O‘zbekiston bo‘ylab yetkazib berish</div>
              <div><span>↻</span> Kafolat va servis xizmati</div>
            </div>
          </div>
        </section>
        <section className="product-specs">
          <div className="product-specs__heading"><span className="eyebrow">MAHSULOT HAQIDA</span><h2>Tavsif va xususiyatlar</h2></div>
          <div className="spec-list">
            <div><span>Mahsulot</span><strong>{product.name}</strong></div>
            <div><span>Kategoriya</span><strong>{product.category}</strong></div>
            <div><span>Mavjudligi</span><strong>{stockStatus.label}</strong></div>
            <div><span>Artikul</span><strong>{product.id.toUpperCase()}</strong></div>
          </div>
        </section>
        {relatedProducts.length > 0 && (
          <section className="related-products">
            <div className="section-heading"><div><span className="eyebrow">SIZ UCHUN</span><h2>O‘xshash mahsulotlar</h2></div></div>
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  onAddToCart={onAddToCart}
                  onNavigate={onNavigate}
                  onUpdateCart={onUpdateCart}
                  product={item}
                  quantity={cart.find((cartItem) => cartItem.id === item.id)?.quantity ?? 0}
                />
              ))}
            </div>
          </section>
        )}
      </main>
  )
}

export default Product
