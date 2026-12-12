const adminLinks = [
  { path: '/admin', label: 'Dashboard', icon: '▦' },
  { path: '/admin/products', label: 'Mahsulotlar', icon: '◈' },
  { path: '/admin/orders', label: 'Buyurtmalar', icon: '▤' },
]

function AdminLayout({ activePage, children, onLogout, onNavigate, onThemeToggle, orderCount, theme }) {
  function navigate(event, path) {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin" onClick={(event) => navigate(event, '/admin')}>
          <span className="brand__mark"><span>+</span></span>
          <span className="brand__name"><span className="brand__initial">R</span>oyal<span>med</span><small>ADMIN PANEL</small></span>
        </a>
        <span className="admin-nav-label">BOSHQARUV</span>
        <nav className="admin-nav" aria-label="Admin menyu">
          {adminLinks.map((link) => (
            <a
              aria-current={activePage === link.path ? 'page' : undefined}
              className={activePage === link.path ? 'is-active' : ''}
              href={link.path}
              key={link.path}
              onClick={(event) => navigate(event, link.path)}
            >
              <span className="admin-nav__icon">{link.icon}</span>
              <span>{link.label}</span>
              {link.path === '/admin/orders' && orderCount > 0 && <b>{orderCount}</b>}
            </a>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <a href="/" onClick={(event) => navigate(event, '/')}>← Do‘konga qaytish</a>
          <span>Royal Med boshqaruv paneli</span>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-mobile-brand">
            <span className="brand__mark"><span>+</span></span>
            <strong>ROYAL MED <small>ADMIN</small></strong>
          </div>
          <nav className="admin-mobile-nav" aria-label="Admin menyu">
            {adminLinks.map((link) => (
              <a
                aria-current={activePage === link.path ? 'page' : undefined}
                className={activePage === link.path ? 'is-active' : ''}
                href={link.path}
                key={link.path}
                onClick={(event) => navigate(event, link.path)}
              >
                {link.label}{link.path === '/admin/orders' && orderCount > 0 ? ` (${orderCount})` : ''}
              </a>
            ))}
          </nav>
          <button
            aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
            className="admin-theme-toggle"
            onClick={onThemeToggle}
            title={theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}
            type="button"
          >
            <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
            <span>{theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}</span>
          </button>
          <button className="admin-logout" onClick={onLogout} type="button">Chiqish</button>
          <a className="admin-topbar__store" href="/" onClick={(event) => navigate(event, '/')}>Do‘konni ko‘rish ↗</a>
        </header>
        <div className="admin-content">
          {children}
          <p className="admin-demo-note">Mahsulotlar va buyurtmalar backend serveridagi SQLite bazasida saqlanadi.</p>
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
