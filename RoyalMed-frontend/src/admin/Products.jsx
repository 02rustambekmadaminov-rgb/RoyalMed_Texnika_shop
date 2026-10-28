import { useState } from 'react'
import { categories, getStockStatus } from '../data/products.js'

const blankProduct = {
  name: '',
  description: '',
  category: 'Diagnostika',
  price: '',
  oldPrice: '',
  stock: '0',
  image: '',
  badge: '',
  color: 'blue',
}

function formatPrice(price) {
  return new Intl.NumberFormat('uz-UZ').format(price)
}

function Products({ onDeleteProduct, onSaveProduct, products }) {
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(blankProduct)
  const [error, setError] = useState('')

  function startCreate() {
    setForm(blankProduct)
    setEditingProduct({ id: null })
    setError('')
  }

  function startEdit(product) {
    setForm({
      ...product,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      stock: String(product.stock),
    })
    setEditingProduct(product)
    setError('')
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submitProduct(event) {
    event.preventDefault()
    const price = Number(form.price)
    const stock = Number(form.stock)
    if (!form.name.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      setError('Mahsulot nomi, musbat narx va 0 yoki undan katta butun miqdorni kiriting.')
      return
    }

    try {
      await onSaveProduct({
        ...form,
        id: editingProduct.id || undefined,
        name: form.name.trim(),
        description: form.description.trim(),
        imageAlt: form.name.trim(),
        price,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
        stock,
        popularity: editingProduct.popularity ?? 0,
      })
      setEditingProduct(null)
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  function deleteProduct(product) {
    if (window.confirm(`“${product.name}” mahsulotini o‘chirmoqchimisiz?`)) onDeleteProduct(product.id)
  }

  return (
    <main className="admin-page">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">KATALOG VA OMBOR</span><h1>Mahsulotlar</h1><p>Mahsulotlar, narxlar va ombordagi miqdorni boshqaring.</p></div>
        <button className="admin-primary-button" onClick={startCreate} type="button">＋ Yangi mahsulot</button>
      </div>
      <section className="admin-card admin-products-card">
        <div className="admin-table-heading"><div><h2>Mahsulotlar ro‘yxati</h2><span>{products.length} ta mahsulot</span></div></div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead><tr><th>Mahsulot</th><th>Kategoriya</th><th>Narxi</th><th>Omborda</th><th>Holati</th><th>Amallar</th></tr></thead>
            <tbody>
              {products.map((product) => {
                const status = getStockStatus(product.stock)
                return (
                  <tr key={product.id}>
                    <td><div className="admin-product-cell"><img src={product.image || undefined} alt="" /><span><strong>{product.name}</strong><small>{product.id.toUpperCase()}</small></span></div></td>
                    <td>{product.category}</td>
                    <td><strong>{formatPrice(product.price)} so‘m</strong></td>
                    <td><span className="admin-stock-value">{product.stock}</span> dona</td>
                    <td><span className={`admin-status admin-status--${status.type}`}>{status.label}</span></td>
                    <td><div className="admin-row-actions"><button onClick={() => startEdit(product)} type="button">Tahrirlash</button><button className="admin-delete-button" onClick={() => deleteProduct(product)} type="button">O‘chirish</button></div></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!products.length && <div className="admin-empty-small"><span>◈</span><p>Hozircha mahsulot yo‘q. Yangi mahsulot qo‘shing.</p></div>}
        </div>
      </section>
      {editingProduct && (
        <div className="admin-modal-overlay" onMouseDown={(event) => event.target === event.currentTarget && setEditingProduct(null)}>
          <section className="admin-product-modal" aria-label="Mahsulot ma’lumotlari" aria-modal="true" role="dialog">
            <div className="admin-modal-heading">
              <div><span className="admin-eyebrow">{editingProduct.id ? 'MAHSULOTNI TAHRIRLASH' : 'YANGI MAHSULOT'}</span><h2>{editingProduct.id ? 'Mahsulotni tahrirlash' : 'Mahsulot qo‘shish'}</h2></div>
              <button className="admin-modal-close" onClick={() => setEditingProduct(null)} type="button" aria-label="Yopish">×</button>
            </div>
            <form className="admin-product-form" onSubmit={submitProduct}>
              <label>Mahsulot nomi <span>*</span><input name="name" onChange={updateField} required value={form.name} /></label>
              <label>Tavsifi<input name="description" onChange={updateField} value={form.description} /></label>
              <div className="admin-form-row">
                <label>Kategoriya<select name="category" onChange={updateField} value={form.category}>{categories.filter((category) => category.name !== 'Barchasi').map((category) => <option key={category.name}>{category.name}</option>)}</select></label>
                <label>Ombordagi soni <span>*</span><input min="0" name="stock" onChange={updateField} required step="1" type="number" value={form.stock} /></label>
              </div>
              <div className="admin-form-row">
                <label>Narxi (so‘m) <span>*</span><input min="1" name="price" onChange={updateField} required step="1" type="number" value={form.price} /></label>
                <label>Eski narxi<input min="0" name="oldPrice" onChange={updateField} step="1" type="number" value={form.oldPrice} /></label>
              </div>
              <label>Rasm URL<input name="image" onChange={updateField} placeholder="https://..." value={form.image} /></label>
              <label>Belgi (ixtiyoriy)<input name="badge" onChange={updateField} placeholder="YANGI, CHEGIRMA..." value={form.badge} /></label>
              {error && <p className="admin-form-error" role="alert">{error}</p>}
              <div className="admin-form-actions"><button className="admin-secondary-button" onClick={() => setEditingProduct(null)} type="button">Bekor qilish</button><button className="admin-primary-button" type="submit">Saqlash</button></div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default Products
