function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function CartPanel({ cart, isOpen, onClose, onCheckout, onUpdateQuantity, total }) {
  if (!isOpen) return null

  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="side-panel" aria-label="Savat" aria-modal="true" role="dialog">
        <div className="panel-heading">
          <div><span className="eyebrow">ROYAL MED</span><h2>Savatingiz <small>({cart.reduce((count, item) => count + item.quantity, 0)})</small></h2></div>
          <button className="close-button" onClick={onClose} type="button" aria-label="Yopish">×</button>
        </div>
        {cart.length ? (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className={`cart-item__image product-card__image--${item.color}`}><img alt="" src={item.image} /></div>
                  <div className="cart-item__info">
                    <strong>{item.name}</strong>
                    <span>{formatPrice(item.price)} so‘m</span>
                    <div className="quantity-control">
                      <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} type="button" aria-label="Kamaytirish">−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => onUpdateQuantity(item.id, Math.min(item.quantity + 1, item.stock))} type="button" aria-label="Ko‘paytirish" disabled={item.quantity >= item.stock}>+</button>
                    </div>
                  </div>
                  <button className="remove-item" onClick={() => onUpdateQuantity(item.id, 0)} type="button" aria-label="Mahsulotni o‘chirish">×</button>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <div><span>Yetkazib berish</span><strong>{total >= 500000 ? 'Bepul' : 'Buyurtma tasdiqlanganda'}</strong></div>
              <div className="cart-total"><span>Jami</span><strong>{formatPrice(total)} <small>so‘m</small></strong></div>
              <button className="button button--primary button--full" onClick={onCheckout} type="button">Buyurtma berish <span>→</span></button>
              <p>Buyurtma berish orqali shaxsiy ma’lumotlarni qayta ishlashga rozilik bildirasiz.</p>
            </div>
          </>
        ) : (
          <div className="cart-empty"><span>♡</span><h3>Savatingiz hozircha bo‘sh</h3><p>O‘zingizga kerakli uskunalarni tanlang.</p><button className="button button--primary" onClick={onClose} type="button">Katalogga qaytish</button></div>
        )}
      </aside>
    </div>
  )
}

export default CartPanel
