function HeroBanner({ onExplore }) {
  return (
    <section className="hero section-wrap">
      <div className="hero__copy">
        <span className="hero__kicker"><i /> ISHONCHLI TIBBIY TEXNIKA</span>
        <h1>Sog‘liq uchun<br />to‘g‘ri <em>tanlov.</em></h1>
        <p>Shifokorlar va klinikalar uchun sifatli tibbiy uskunalar. Ishonchli brendlar, qulay narxlar va professional xizmat.</p>
        <div className="hero__actions">
          <button className="button button--primary" onClick={onExplore} type="button">Mahsulotlarni ko‘rish <span>↗</span></button>
          <a className="hero__contact" href="tel:+998712000707"><span className="phone-icon">⌕</span><span><strong>+998 71 200 07 07</strong><small>Maslahat uchun qo‘ng‘iroq qiling</small></span></a>
        </div>
        <div className="hero__trust"><span className="trust-avatars"><i>R</i><i>M</i><i>+</i></span><span><b>2 500+</b> mutaxassis bizga ishonadi</span></div>
      </div>
      <div className="hero__visual">
        <div className="hero__image" role="img" aria-label="Zamonaviy tibbiy uskunalar" />
        <div className="hero-sticker"><span>✓</span><strong>100%</strong><small>sertifikatlangan<br />mahsulotlar</small></div>
        <div className="hero-note"><span className="hero-note__icon">✳</span><span><strong>Professional sifat</strong><small>Har bir mahsulotda</small></span></div>
      </div>
      <div className="hero__pagination"><i className="active" /><i /><i /><span>01 <b>/</b> 03</span></div>
    </section>
  )
}

export default HeroBanner
