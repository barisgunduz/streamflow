import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'

const DEMO = { email: 'demo@user.com', password: 'demo123', name: 'Demo User' }

export default function LoginPage() {
  const { login, register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState('login') // login | register
  const [name, setName] = useState(DEMO.name)
  const [email, setEmail] = useState(DEMO.email)
  const [password, setPassword] = useState(DEMO.password)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) navigate('/')
  }, [isAuthenticated, navigate])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'login') {
        await login({ email, password })
      } else {
        await register({ email, password, name })
      }
      navigate('/home')
    } catch (err) {
      setError(err?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-center">
      <div className="login">
        <div className="login-brand">
          <div className="brand-logo big">SF</div>
          <div>
            <div className="login-title">StreamFlow</div>
            <div className="login-sub">Tek hesap. Her kullanıcı yayıncı da olabilir, izleyici de.</div>
          </div>
        </div>

        <div className="toggle">
          <button
            type="button"
            className={tab === 'login' ? 'toggle-btn active' : 'toggle-btn'}
            onClick={() => setTab('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={tab === 'register' ? 'toggle-btn active' : 'toggle-btn'}
            onClick={() => setTab('register')}
          >
            Register
          </button>
        </div>

        <form onSubmit={onSubmit} className="form" style={{ marginTop: 12 }}>
          {tab === 'register' ? (
            <label className="label">
              Nickname
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
          ) : null}

          <label className="label">
            Email
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="label">
            Password
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          <div className="row">
            <button className="btn" disabled={loading} type="submit">
              {loading ? 'Please wait…' : tab === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </div>

          {error ? <div className="error">{error}</div> : null}

          <div className="hint">
            Demo için alanlar otomatik dolu. Admin hesabı UI’da görünmez — sadece admin email/password bilen giriş yapabilir.
            <br />
            Backend-ready: <code>VITE_API_MODE=real</code> + <code>VITE_API_BASE_URL</code>
          </div>
        </form>
      </div>
    </div>
  )
}
