import React from 'react'
import { api } from '../api/client'
import { useAuth } from '../components/AuthProvider'
import { Badge, Card } from '../components/Ui'
import { PLATFORMS } from '../mock/db'

function emptySocials() {
  const obj = {}
  for (const p of PLATFORMS) obj[p.key] = ''
  return obj
}

export default function SettingsPage() {
  const { me, refreshMe } = useAuth()

  const [email, setEmail] = React.useState(me?.email || '')
  const [password, setPassword] = React.useState('')

  const [profile, setProfile] = React.useState({
    name: me?.name || '',
    avatar: me?.avatar || '',
    bio: me?.bio || '',
    primaryPlatform: me?.primaryPlatform || 'kick',
    socials: { ...emptySocials(), ...(me?.socials || {}) }
  })

  const [widgets, setWidgets] = React.useState((me?.widgets || []).map((w) => ({ ...w })))
  const [newWidget, setNewWidget] = React.useState({ imageUrl: '', linkUrl: '' })
  const [widgetPreview, setWidgetPreview] = React.useState('')

  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState('')
  const [ok, setOk] = React.useState('')

  React.useEffect(() => {
    setEmail(me?.email || '')
    setProfile({
      name: me?.name || '',
      avatar: me?.avatar || '',
      bio: me?.bio || '',
      primaryPlatform: me?.primaryPlatform || 'kick',
      socials: { ...emptySocials(), ...(me?.socials || {}) }
    })
    setWidgets((me?.widgets || []).map((w) => ({ ...w })))
  }, [me?.id])

  async function saveAll() {
    setSaving(true)
    setError('')
    setOk('')
    try {
      if (email !== (me?.email || '') || password) {
        await api.updateAccount({ email, password: password || '' })
        setPassword('')
      }
      await api.updateMe(profile)
      await api.updateWidgets(widgets)
      await refreshMe()
      setOk('Saved.')
    } catch (e) {
      setError(e?.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleWidgetFile(file) {
    if (!file) return
    // basic limits for demo: 2MB, image only
    if (!String(file.type || '').startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image is too large (max 2MB).')
      return
    }
    setError('')
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
    setNewWidget((w) => ({ ...w, imageUrl: dataUrl }))
    setWidgetPreview(dataUrl)
  }

  function addWidget() {
    const img = String(newWidget.imageUrl || '').trim()
    const link = String(newWidget.linkUrl || '').trim()
    if (!img || !link) return
    setWidgets((prev) => [...prev, { id: `w_${Date.now()}`, imageUrl: img, linkUrl: link }])
    setNewWidget({ imageUrl: '', linkUrl: '' })
    setWidgetPreview('')
  }

  function removeWidget(id) {
    setWidgets((prev) => prev.filter((w) => w.id !== id))
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Settings</div>
          <div className="muted">Hesap + profil + widget düzenlemeleri buradan yapılır.</div>
        </div>
        <button className="btn" disabled={saving} onClick={saveAll}>{saving ? 'Saving…' : 'Save changes'}</button>
      </div>

      {error ? <div className="error">{error}</div> : null}
      {ok ? <div className="row" style={{ borderColor: 'rgba(90,211,255,.35)' }}>{ok}</div> : null}

      <Card title="Account" right={<Badge variant="muted">{me?.isAdmin ? 'admin' : 'user'}</Badge>}>
        <div className="form">
          <label className="label">
            Email
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="label">
            New password
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          <div className="muted" style={{ fontSize: 12 }}>
            Not: Mock modda kayıtlar demo hafızada tutulur. Real backend gelince bu ekran doğrudan API’ye bağlanacak.
          </div>
        </div>
      </Card>

      <Card title="Profile" right={<Badge variant={me?.verified ? 'default' : 'muted'}>{me?.verified ? 'verified' : 'not verified'}</Badge>}>
        <div className="form">
          <label className="label">
            Nickname
            <input className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </label>

          <label className="label">
            Avatar URL
            <input className="input" value={profile.avatar} onChange={(e) => setProfile({ ...profile, avatar: e.target.value })} />
          </label>

          <label className="label">
            Channel description
            <textarea className="input" rows={3} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
          </label>

          <label className="label">
            Primary platform (Home/Watch link default)
            <select className="input" value={profile.primaryPlatform} onChange={(e) => setProfile({ ...profile, primaryPlatform: e.target.value })}>
              {PLATFORMS.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </label>

          <div className="divider" />
          <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Social links (Calendar + Home “İzle” butonları buradan link çeker)</div>

          {PLATFORMS.map((p) => (
            <label className="label" key={p.key}>
              {p.label} URL
              <input
                className="input"
                placeholder={`https://${p.key}.com/yourhandle`}
                value={profile.socials?.[p.key] || ''}
                onChange={(e) => setProfile({ ...profile, socials: { ...profile.socials, [p.key]: e.target.value } })}
              />
            </label>
          ))}
        </div>
      </Card>

      <Card title="Widgets" right={<Badge variant={widgets.length ? 'default' : 'muted'}>{widgets.length ? `${widgets.length}` : '—'}</Badge>}>
        <div className="form">
          <div className="muted" style={{ fontSize: 12 }}>
            Widget: görsel + link. Profil sayfasında 4’lü grid olarak görünür. Donate / sponsor / link vb.
          </div>

          <div className="row" style={{ gap: 10, alignItems: 'flex-end' }}>
            <label className="label" style={{ flex: 1 }}>
              Image (upload)
              <input className="input" type="file" accept="image/*" onChange={(e) => handleWidgetFile(e.target.files?.[0] || null)} />
            </label>

            <label className="label" style={{ flex: 1 }}>
              Or Image URL (optional)
              <input className="input" value={newWidget.imageUrl} onChange={(e) => { setNewWidget({ ...newWidget, imageUrl: e.target.value }); setWidgetPreview(e.target.value) }} placeholder="https://..." />
            </label>

            <label className="label" style={{ flex: 1 }}>
              Link URL
              <input className="input" value={newWidget.linkUrl} onChange={(e) => setNewWidget({ ...newWidget, linkUrl: e.target.value })} />
            </label>

            <button className="btn" type="button" onClick={addWidget}>Add</button>
          </div>

          {widgetPreview ? (
            <div style={{ marginTop: 10 }}>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Preview</div>
              <img src={widgetPreview} alt="preview" style={{ width: '100%', maxWidth: 360, borderRadius: 12, border: '1px solid var(--border)' }} />
            </div>
          ) : null}

          {widgets.length ? (
            <div className="grid4" style={{ marginTop: 10 }}>
              {widgets.map((w) => (
                <div key={w.id} className="widget-card" style={{ position: 'relative' }}>
                  <a href={w.linkUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <img className="widget-img" src={w.imageUrl} alt="widget" />
                    <div className="widget-caption">{w.linkUrl}</div>
                  </a>
                  <button className="btn btn-ghost btn-small" type="button" onClick={() => removeWidget(w.id)} style={{ position: 'absolute', top: 8, right: 8 }}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
