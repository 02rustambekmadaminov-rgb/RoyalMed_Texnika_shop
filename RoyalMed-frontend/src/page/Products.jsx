import { useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import { categories } from '../data/products.js'

function Products({ cart, onAddToCart, onNavigate, onUpdateCart, products, query, onSearch }) {
  const [category, setCategory] = useState(() => new URLSearchParams(window.location.search).get('category') || 'Barchasi')
  const [availability, setAvailability] = useState('Barchasi')
  const [sort, setSort] = useState('popular')

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    const filtered = products.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase().includes(normalizedQuery)
      const matchesCategory = category === 'Barchasi' || product.category === category
      const matchesAvailability =
        availability === 'Barchasi' ||
        (availability === 'Mavjud' && product.stock > 0) ||
        (availability === 'Kam qoldi' && product.stock > 0 && product.stock < 5)

      return matchesQuery && matchesCategory && matchesAvailability
    })

    if (sort === 'price-low') return filtered.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') return filtered.sort((a, b) => b.price - a.price)
    return filtered.sort((a, b) => b.popularity - a.popularity)
  }, [availability, category, products, query, sort])

  function clearFilters() {
    setCategory('Barchasi')
    setAvailability('Barchasi')
    onSearch('')
  }

  return (
    <main className="products-page section-wrap">
      <div className="products-page__intro">
        <span className="eyebrow">ROYAL MED DO‘KONI</span>
        <h1>Mahsulotlar</h1>
        <p>Shifokorlar, klinikalar va uy sharoitida foydalanish uchun ishonchli tibbiy texnika.</p>
      </div>
      <div className="section-heading products-page__heading">
        <div><span className="eyebrow">KATALOG</span><h2>Barcha mahsulotlar</h2></div>
        <label className="sort-control">
          <span className="sr-only">Saralash</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="popular">Mashhurligi bo‘yicha</option>
            <option value="price-low">Avval arzonlari</option>
            <option value="price-high">Avval qimmatlari</option>
          </select>
        </label>
      </div>
      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <div className="sidebar-heading">Kategoriyalar <span>⌄</span></div>
          <div className="category-list">
            {categories.map((item) => (
              <button
                className={`category-button${category === item.name ? ' is-active' : ''}`}
                key={item.name}
                onClick={() => setCategory(item.name)}
                type="button"
              >
                <span className="category-button__icon">{item.icon}</span>
                <span>{item.name}</span>
                {item.name === 'Barchasi' && <span className="category-count">{products.length}</span>}
              </button>
            ))}
          </div>
          <div className="sidebar-divider" />
          <div className="sidebar-heading">Mavjudligi</div>
          <div className="availability-list">
            {['Barchasi', 'Mavjud', 'Kam qoldi'].map((item) => (
              <button
                className={`availability-button${availability === item ? ' is-active' : ''}`}
                key={item}
                onClick={() => setAvailability(item)}
                type="button"
              >
                <span className="radio-mark" />
                {item}
              </button>
            ))}
          </div>
          <div className="sidebar-promo">
            <span>ROYAL MED</span>
            <strong>Sog‘liq uchun<br />ishonchli tanlov</strong>
            <a href="/#about" onClick={(event) => {
              event.preventDefault()
              onNavigate('/#about')
            }}>Biz haqimizda <span aria-hidden="true">↗</span></a>
          </div>
        </aside>

        <div className="product-area">
          <div className="catalog-toolbar">
            <div className="active-filters">
              {query && <button className="filter-chip" onClick={() => onSearch('')} type="button">Qidiruv: {query} <span>×</span></button>}
              {category !== 'Barchasi' && <button className="filter-chip" onClick={() => setCategory('Barchasi')} type="button">{category} <span>×</span></button>}
              {availability !== 'Barchasi' && <button className="filter-chip" onClick={() => setAvailability('Barchasi')} type="button">{availability} <span>×</span></button>}
            </div>
            <span className="result-count">{filteredProducts.length} ta mahsulot</span>
          </div>
          {filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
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
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <h3>Mahsulot topilmadi</h3>
              <p>Boshqa so‘z bilan qidiring yoki filtrlarni o‘zgartiring.</p>
              <button className="button button--outline" onClick={clearFilters} type="button">Filtrlarni tozalash</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default Products
