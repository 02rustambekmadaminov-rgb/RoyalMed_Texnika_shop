import { useEffect, useState } from 'react'
import { apiRequest, subscribeToProductUpdates } from './api.js'
import CartPanel from './components/CartPanel.jsx'
import CheckoutDialog from './components/CheckoutDialog.jsx'
import Footer from './components/Footer.jsx'
import StoreHeader from './components/StoreHeader.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminDashboard from './admin/Dashboard.jsx'
import AdminOrders from './admin/Orders.jsx'
import AdminProducts from './admin/Products.jsx'
import AdminLogin from './admin/AdminLogin.jsx'
import Home from './page/Home.jsx'
import Product from './page/Product.jsx'
import Products from './page/Products.jsx'
import './App.css'

function reconcileCart(currentCart, latestProducts) {
  return currentCart
    .map((item) => {
      const currentProduct = latestProducts.find((product) => product.id === item.id)
      return currentProduct
        ? { ...currentProduct, quantity: Math.min(item.quantity, currentProduct.stock) }
        : null
    })
    .filter((item) => item && item.quantity > 0)
}

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [apiError, setApiError] = useState('')
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem('royalmed-admin-token') || '')
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('royalmed-theme')
    return savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  })

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('royalmed-theme', theme)
  }, [theme])

  useEffect(() => {
    let active = true
    apiRequest('/products')
      .then((result) => {
        if (active) {
          setProducts(result)
          setCart((currentCart) => reconcileCart(currentCart, result))
          setApiError('')
        }
      })
      .catch((error) => {
        if (active) setApiError(error.message)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const unsubscribe = subscribeToProductUpdates(() => {
      apiRequest('/products')
        .then((result) => {
          if (active) {
            setProducts(result)
            setCart((currentCart) => reconcileCart(currentCart, result))
          }
        })
        .catch((error) => {
          if (active) setApiError(error.message)
        })
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!adminToken) {
      return () => { active = false }
    }
    apiRequest('/orders', { token: adminToken })
      .then((result) => {
        if (active) {
          setOrders(result)
          setApiError('')
        }
      })
      .catch((error) => {
        if (!active) return
        if (error.message.includes('Admin panelga kirish')) {
          sessionStorage.removeItem('royalmed-admin-token')
          setAdminToken('')
          setOrders([])
        }
        setApiError(error.message)
      })
    return () => { active = false }
  }, [adminToken])

  function navigate(nextPath) {
    if (window.location.pathname + window.location.hash === nextPath) return
    const nextUrl = new URL(nextPath, window.location.origin)
    window.history.pushState({}, '', nextUrl)
    setPath(nextUrl.pathname)
    if (nextUrl.hash) {
      requestAnimationFrame(() => document.getElementById(nextUrl.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  function searchProducts(nextQuery) {
    setQuery(nextQuery)
    if (window.location.pathname !== '/products') navigate('/products')
  }

  function addToCart(product) {
    if (product.stock < 1) return
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id)
      if (existing?.quantity >= product.stock) return currentCart
      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item,
        )
      }
      return [...currentCart, { ...product, quantity: 1 }]
    })
  }

  function updateCart(productId, nextQuantity) {
    setCart((currentCart) =>
      nextQuantity < 1
        ? currentCart.filter((item) => item.id !== productId)
        : currentCart.map((item) => (item.id === productId ? { ...item, quantity: nextQuantity } : item)),
    )
  }

  async function submitOrder(customer) {
    if (!cart.length || isSubmittingOrder) return
    setCheckoutError('')
    setIsSubmittingOrder(true)
    try {
      const result = await apiRequest('/orders', {
        method: 'POST',
        body: { customer, items: cart.map(({ id, quantity }) => ({ id, quantity })) },
      })
      setOrders((currentOrders) => [result.order, ...currentOrders])
      setProducts(result.products)
      setCart([])
      setIsCheckoutOpen(false)
      setIsCartOpen(false)
      window.alert(`${customer.name}, buyurtmangiz qabul qilindi. Buyurtma raqami: ${result.order.id}`)
    } catch (error) {
      setCheckoutError(error.message)
    } finally {
      setIsSubmittingOrder(false)
    }
  }

  async function saveProduct(product) {
    const exists = products.some((item) => item.id === product.id)
    const savedProduct = await apiRequest(exists ? `/products/${product.id}` : '/products', {
      method: exists ? 'PUT' : 'POST',
      token: adminToken,
      body: product,
    })
    setProducts((currentProducts) => exists
      ? currentProducts.map((item) => (item.id === savedProduct.id ? savedProduct : item))
      : [savedProduct, ...currentProducts])
    setCart((currentCart) =>
      currentCart
        .filter((item) => item.id !== savedProduct.id || savedProduct.stock > 0)
        .map((item) => item.id === savedProduct.id ? { ...savedProduct, quantity: Math.min(item.quantity, savedProduct.stock) } : item)
        .filter((item) => item.quantity > 0),
    )
    setApiError('')
    return savedProduct
  }

  async function deleteProduct(productIdToDelete) {
    try {
      await apiRequest(`/products/${productIdToDelete}`, { method: 'DELETE', token: adminToken })
      setProducts((currentProducts) => currentProducts.filter((product) => product.id !== productIdToDelete))
      setCart((currentCart) => currentCart.filter((item) => item.id !== productIdToDelete))
      setApiError('')
    } catch (error) {
      setApiError(error.message)
    }
  }

  async function updateOrder(orderId, status) {
    try {
      const order = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        token: adminToken,
        body: { status },
      })
      setOrders((currentOrders) => currentOrders.map((item) => item.id === order.id ? order : item))
      setApiError('')
    } catch (error) {
      setApiError(error.message)
    }
  }

  async function loginAdmin(credentials) {
    const result = await apiRequest('/auth/login', { method: 'POST', body: credentials })
    sessionStorage.setItem('royalmed-admin-token', result.token)
    setAdminToken(result.token)
    setApiError('')
  }

  function logoutAdmin() {
    const token = adminToken
    sessionStorage.removeItem('royalmed-admin-token')
    setAdminToken('')
    setOrders([])
    apiRequest('/auth/logout', { method: 'POST', token })
      .catch((error) => console.error('Admin sessiyasini serverda tugatib bo‘lmadi:', error.message))
  }

  const productId = path.match(/^\/product\/([^/]+)\/?$/)?.[1]
  const selectedProduct = products.find((product) => product.id === productId)
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const isProductsPage = path === '/products'
  const selectedProductQuantity = cart.find((item) => item.id === selectedProduct?.id)?.quantity ?? 0
  const adminPage = path === '/admin/products'
    ? '/admin/products'
    : path === '/admin/orders'
      ? '/admin/orders'
      : path.startsWith('/admin')
        ? '/admin'
        : null

  if (adminPage) {
    if (!adminToken) return <AdminLogin onLogin={loginAdmin} />
    return (
      <AdminLayout
        activePage={adminPage}
        onLogout={logoutAdmin}
        onNavigate={navigate}
        onThemeToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        orderCount={orders.length}
        theme={theme}
      >
        {apiError && <p className="admin-api-error" role="alert">{apiError}</p>}
        {adminPage === '/admin/products' ? (
          <AdminProducts onDeleteProduct={deleteProduct} onSaveProduct={saveProduct} products={products} />
        ) : adminPage === '/admin/orders' ? (
          <AdminOrders onUpdateOrder={updateOrder} orders={orders} />
        ) : (
          <AdminDashboard onNavigate={navigate} orders={orders} products={products} />
        )}
      </AdminLayout>
    )
  }

  return (
    <div className="storefront">
      {apiError && <p className="store-api-error" role="alert">{apiError}</p>}
      <div className="announcement">
        <span className="announcement__sparkle">✦</span>
        Toshkent bo‘ylab 500 000 so‘mdan yuqori buyurtmalarga yetkazib berish bepul
        <button onClick={() => navigate('/products')} type="button">Mahsulotlar <span aria-hidden="true">→</span></button>
      </div>
      <StoreHeader
        activePage={productId || isProductsPage ? 'products' : 'home'}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        onNavigate={navigate}
        onSearch={searchProducts}
        onThemeToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        query={query}
        theme={theme}
      />
      {productId ? (
        selectedProduct ? (
          <Product
            cart={cart}
            onAddToCart={addToCart}
            onNavigate={navigate}
            onUpdateCart={updateCart}
            product={selectedProduct}
            products={products}
            quantity={selectedProductQuantity}
          />
        ) : (
          <main className="not-found section-wrap">
            <span className="eyebrow">404 — MAHSULOT TOPILMADI</span>
            <h1>Bu mahsulot mavjud emas</h1>
            <button className="button button--primary" onClick={() => navigate('/')} type="button">Bosh sahifaga qaytish</button>
          </main>
        )
      ) : isProductsPage ? (
        <Products cart={cart} onAddToCart={addToCart} onNavigate={navigate} onSearch={setQuery} onUpdateCart={updateCart} products={products} query={query} />
      ) : (
        <Home cart={cart} onAddToCart={addToCart} onNavigate={navigate} onUpdateCart={updateCart} products={products} />
      )}
      <Footer onNavigate={navigate} />
      <CartPanel
        cart={cart}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false)
          setCheckoutError('')
          setIsCheckoutOpen(true)
        }}
        onUpdateQuantity={updateCart}
        total={cartTotal}
      />
      <CheckoutDialog
        error={checkoutError}
        isOpen={isCheckoutOpen}
        isSubmitting={isSubmittingOrder}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={submitOrder}
        total={cartTotal}
      />
    </div>
  )
}

export default App
