function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function CheckoutDialog({ error, isOpen, isSubmitting, onClose, onSubmit, total }) {
  if (!isOpen) return null

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onSubmit({
      name: formData.get('name').trim(),
      phone: formData.get('phone').trim(),
      address: formData.get('address').trim(),
      comment: formData.get('comment').trim(),
    })
  }

  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="checkout-dialog" aria-label="Buyurtma berish" aria-modal="true" role="dialog">
        <div className="panel-heading">
          <div><span className="eyebrow">BIR QADAM QOLDI</span><h2>Buyurtmani rasmiylashtirish</h2></div>
          <button className="close-button" onClick={onClose} type="button" aria-label="Yopish">×</button>
        </div>
        <p className="checkout-intro">Buyurtmangiz serverga yuboriladi. Ombordagi mavjud miqdor buyurtma tasdiqlanganda yangilanadi.</p>
        <form className="checkout-form" onSubmit={handleSubmit}>
          <label>Ism-familiya <span>*</span><input autoComplete="name" name="name" placeholder="Masalan, Ali Valiyev" required /></label>
          <label>Telefon raqam <span>*</span><input autoComplete="tel" name="phone" placeholder="+998 __ ___ __ __" required type="tel" /></label>
          <label>Manzil yoki filial<input autoComplete="street-address" name="address" placeholder="Shahar, ko‘cha, uy" /></label>
          <label>Izoh<textarea name="comment" placeholder="Buyurtmangiz bo‘yicha qo‘shimcha ma’lumot" rows="3" /></label>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <div className="checkout-total"><span>Buyurtma summasi</span><strong>{formatPrice(total)} so‘m</strong></div>
          <button className="button button--primary button--full" disabled={isSubmitting} type="submit">{isSubmitting ? 'Yuborilmoqda…' : 'Buyurtmani tasdiqlash'} {!isSubmitting && <span>→</span>}</button>
        </form>
      </section>
    </div>
  )
}

export default CheckoutDialog
