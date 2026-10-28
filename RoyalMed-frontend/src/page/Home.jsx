import HeroBanner from '../components/HeroBanner.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { categories } from '../data/products.js'

function Home({ cart, onAddToCart, onNavigate, onUpdateCart, products }) {
  const featuredProducts = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 3)

  return (
    <main>
      <HeroBanner onExplore={() => onNavigate('/products')} />
      <section className="benefits" aria-label="Royal Med afzalliklari">
        <div className="benefit"><span className="benefit__icon">✦</span><span><strong>Sifat kafolati</strong><small>Sertifikatlangan mahsulotlar</small></span></div>
        <div className="benefit"><span className="benefit__icon">⌁</span><span><strong>Tez yetkazib berish</strong><small>O‘zbekiston bo‘ylab</small></span></div>
        <div className="benefit"><span className="benefit__icon">♡</span><span><strong>Mutaxassis yordami</strong><small>Tanlashda ko‘mak beramiz</small></span></div>
        <div className="benefit"><span className="benefit__icon">₸</span><span><strong>Qulay to‘lov</strong><small>Naqd yoki o‘tkazma</small></span></div>
      </section>

      <section className="home-categories section-wrap">
        <div className="section-heading">
          <div><span className="eyebrow">KATEGORIYALAR</span><h2>Kerakli uskuna — bir joyda</h2><p>Tibbiyot amaliyotingiz uchun kerakli yo‘nalishni tanlang.</p></div>
          <button className="text-link" onClick={() => onNavigate('/products')} type="button">Barcha mahsulotlar <span>→</span></button>
        </div>
        <div className="home-category-grid">
          {categories.filter((category) => category.name !== 'Barchasi').map((category, index) => (
            <button className={`home-category home-category--${index + 1}`} key={category.name} onClick={() => onNavigate(`/products?category=${encodeURIComponent(category.name)}`)} type="button">
              <span className="home-category__icon">{category.icon}</span>
              <strong>{category.name}</strong>
              <span className="home-category__arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="featured section-wrap" id="featured">
        <div className="section-heading">
          <div><span className="eyebrow">KO‘P TANLANAYOTGANLAR</span><h2>Mashhur mahsulotlar</h2><p>Sifat va qulaylikni birlashtirgan, ko‘p xarid qilinadigan uskunalar.</p></div>
          <button className="text-link" onClick={() => onNavigate('/products')} type="button">Mahsulotlarni ko‘rish <span>→</span></button>
        </div>
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              onAddToCart={onAddToCart}
              onNavigate={onNavigate}
              onUpdateCart={onUpdateCart}
              product={product}
              quantity={cart.find((item) => item.id === product.id)?.quantity ?? 0}
            />
          ))}
        </div>
      </section>

      <section className="expert-banner section-wrap" id="about">
        <div>
          <span className="eyebrow">SIZGA YORDAM BERAMIZ</span>
          <h2>Qaysi uskuna kerakligini bilmayapsizmi?</h2>
          <p>Mutaxassislarimiz sizga mos yechimni topishga yordam beradi.</p>
        </div>
        <a className="button button--light" href="tel:+998712000707">Mutaxassis bilan bog‘lanish <span>↗</span></a>
      </section>
    </main>
  )
}

export default Home
