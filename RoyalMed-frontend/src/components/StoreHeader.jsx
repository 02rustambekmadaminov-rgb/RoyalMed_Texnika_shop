import { useState } from 'react'

function StoreHeader({ activePage, cartCount, onCartClick, onNavigate, onSearch, onThemeToggle, query, theme }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navigateTo = (event, href) => {
    if (!onNavigate) return
    event.preventDefault()
    setMenuOpen(false)
    onNavigate(href)
  }

  return (
    <header className={`site-header${searchOpen ? ' search-open' : ''}`}>
      <a className="brand" href="/" onClick={(event) => navigateTo(event, '/')} aria-label="Royal Med bosh sahifa">
        <span className="brand__mark"><span>+</span></span>
        <span className="brand__name"><span className="brand__initial">R</span>oyal<span>med</span><small>TIBBIY TEXNIKA</small></span>
      </a>
      <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Asosiy navigatsiya">
        <a className={activePage === 'home' ? 'main-nav__active' : ''} href="/" onClick={(event) => navigateTo(event, '/')}>Bosh sahifa</a>
        <a className={activePage === 'products' ? 'main-nav__active' : ''} href="/products" onClick={(event) => navigateTo(event, '/products')}>Mahsulotlar</a>
        <a href="/#about" onClick={(event) => navigateTo(event, '/#about')}>Biz haqimizda</a>
        <a href="tel:+998712000707" onClick={() => setMenuOpen(false)}>Aloqa</a>
      </nav>
      <div className="header-actions">
        <label className={`search-box${searchOpen ? ' is-open' : ''}`}>
          <button className="search-trigger" onClick={() => setSearchOpen((open) => !open)} type="button" aria-label="Qidiruvni ochish">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
          </button>
          <input onChange={(event) => onSearch(event.target.value)} placeholder="Mahsulot qidirish" type="search" value={query} />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button theme-toggle" onClick={onThemeToggle} type="button" aria-label={theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}>
          {theme === 'dark' ? '☼' : '☾'}
        </button>
        <button className="cart-button" onClick={onCartClick} type="button">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
          <span>Savat</span><b>{cartCount}</b>
        </button>
        <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} type="button" aria-label="Menyuni ochish">
          <span /><span />
        </button>
      </div>
    </header>
  )
}

export default StoreHeader
