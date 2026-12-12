import { useState } from 'react'

function AdminLogin({ onLogin }) {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError('')
    setIsSubmitting(true)
    try {
      await onLogin({
        username: formData.get('username').trim(),
        password: formData.get('password'),
      })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-login-brand">
          <span className="brand__mark"><span>+</span></span>
          <span className="brand__name"><span className="brand__initial">R</span>oyal<span>med</span><small>ADMIN PANEL</small></span>
        </div>
        <span className="admin-eyebrow">XAVFSIZ KIRISH</span>
        <h1>Admin panelga kirish</h1>
        <p>Davom etish uchun admin login va parolingizni kiriting.</p>
        <label>Login<input autoComplete="username" name="username" required /></label>
        <label>Parol<input autoComplete="current-password" name="password" required type="password" /></label>
        {error && <p className="admin-login-error" role="alert">{error}</p>}
        <button className="admin-primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Tekshirilmoqda…' : 'Kirish'}
        </button>
        <a href="/">← Do‘konga qaytish</a>
      </form>
    </main>
  )
}

export default AdminLogin
