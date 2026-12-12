function Footer({ onNavigate }) {
  const navigateTo = (event, path) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <footer className="site-footer" id="footer">
      <div className="footer-main section-wrap">
        <div className="footer-brand">
          <a className="brand brand--footer" href="/" onClick={(event) => navigateTo(event, '/')} aria-label="Royal Med bosh sahifa">
            <span className="brand__mark"><span>+</span></span>
            <span className="brand__name"><span className="brand__initial">R</span>oyal<span>med</span><small>TIBBIY TEXNIKA</small></span>
          </a>
          <p>Sog‘liqni asrash yo‘lida ishonchli hamkoringiz.</p>
        </div>
        <div className="footer-column"><strong>Do‘kon</strong><a href="/products" onClick={(event) => navigateTo(event, '/products')}>Mahsulotlar</a><a href="/#about" onClick={(event) => navigateTo(event, '/#about')}>Biz haqimizda</a><a href="/#footer" onClick={(event) => navigateTo(event, '/#footer')}>Yetkazib berish</a></div>
        <div className="footer-column"><strong>Yordam</strong><a href="tel:+998712000707">Bog‘lanish</a><a href="#footer">To‘lov usullari</a><a href="#footer">Savol-javob</a></div>
        <div className="footer-contact"><strong>Biz bilan bog‘laning</strong><a href="tel:+998712000707">+998 71 200 07 07</a><span>Dush–Shan: 09:00 — 18:00</span></div>
      </div>
      <div className="footer-bottom section-wrap">
        <span>© 2025 Royal Med. Barcha huquqlar himoyalangan.</span>
        <span className="footer-bottom__credits">
          Made for better care <b>✳</b>
          <a href="/admin" onClick={(event) => navigateTo(event, '/admin')}>Admin paneli</a>
        </span>
      </div>
    </footer>
  )
}

export default Footer
