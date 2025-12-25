import React from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { useTheme } from './ThemeProvider'
import { IconButton } from './Ui'

const navItems = [
  { to: '/home', label: 'Home', icon: '🏠' },
  { to: '/calendar', label: 'Calendar', icon: '🗓️' },
  { to: '/live', label: 'Live', icon: '🔴' },
  { to: '/following', label: 'Following', icon: '⭐' },
  { to: '/search', label: 'Search', icon: '🔎' },
  { to: '/profile', label: 'Profile', icon: '👤' },
  { to: '/settings', label: 'Settings', icon: '⚙️' }
]

export default function AppShell() {
  const { me, logout } = useAuth()
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const loc = useLocation()
  const [menuOpen, setMenuOpen] = React.useState(false)

  React.useEffect(() => {
    setMenuOpen(false)
  }, [loc.pathname])

  return (
    <div className="layout">
      <div className="topbar">
        <div className="topbar-left">
          <IconButton title="Menu" onClick={() => setMenuOpen((s) => !s)}>
            ☰
          </IconButton>
          <div className="topbar-title">StreamFlow</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <IconButton title="Toggle theme" onClick={toggle}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </IconButton>
          <IconButton
            title="Logout"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            ⎋
          </IconButton>
        </div>
      </div>

      {menuOpen ? <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} /> : null}
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-logo">SF</div>
          <div>
            <div className="brand-title">StreamFlow</div>
            <div className="brand-sub">Schedule + Live hub</div>
          </div>
        </div>

        <nav className="nav">
          {navItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{it.icon}</span>
              <span>{it.label}</span>
            </NavLink>
          ))}
          {me?.isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">🛡️</span>
              <span>Admin</span>
            </NavLink>
          ) : null}
        </nav>

        <div className="sidebar-footer">
          <div className="mini-profile">
            <div className="avatar"><img src={me?.avatar} alt={me?.name} /></div>
            <div style={{ minWidth: 0 }}>
              <div className="mini-name">{me?.name || '...'}</div>
              <div className="mini-role">{me?.isAdmin ? 'admin' : 'user'}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={toggle}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
