import { getStockStatus } from '../data/products.js'

function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function ProductCard({ product, onAddToCart, onNavigate, onUpdateCart, quantity = 0 }) {
  const stockStatus = getStockStatus(product.stock)
  const openProduct = () => onNavigate?.(`/product/${product.id}`)

  return (
    <article className="product-card">
      <div className={`product-card__image product-card__image--${product.color}`}>
        <img src={product.image || undefined} alt={product.imageAlt} loading="lazy" />
        {product.badge && <span className={`product-badge${product.badge === 'CHEGIRMA' ? ' product-badge--sale' : ''}`}>{product.badge}</span>}
        <button className="favorite-button" type="button" aria-label={`${product.name}ni saralanganlarga qo‘shish`}>♡</button>
      </div>
      <div className="product-card__body">
        <div className="product-card__meta"><span>{product.category}</span><span className="product-rating">★ <b>4.9</b></span></div>
        <h3><button className="product-card__title" onClick={openProduct} type="button">{product.name}</button></h3>
        <p className="product-card__description">{product.description}</p>
        <div className={`stock-status stock-status--${stockStatus.type}`}><i />{stockStatus.label}</div>
        <div className="product-card__bottom">
          <div className="price">
            <strong>{formatPrice(product.price)} <small>so‘m</small></strong>
            {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}
          </div>
          <div className="product-card__controls">
            <button className="details-button" aria-label={`${product.name} tafsilotlari`} onClick={openProduct} type="button">Batafsil ↗</button>
            {quantity > 0 ? (
              <div className="product-quantity-control" aria-label={`${product.name} miqdori`}>
                <button onClick={() => onUpdateCart(product.id, quantity - 1)} type="button" aria-label="Mahsulot sonini kamaytirish">−</button>
                <span>{quantity}</span>
                <button disabled={quantity >= product.stock} onClick={() => onAddToCart(product)} type="button" aria-label="Mahsulot sonini oshirish">+</button>
              </div>
            ) : (
              <button
                className="add-button"
                onClick={() => onAddToCart(product)}
                type="button"
                disabled={!product.stock}
                aria-label={`${product.name}ni savatga qo‘shish`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
