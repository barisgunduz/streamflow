import React from 'react'
import { api } from '../api/client'
import { useAuth } from '../components/AuthProvider'
import { Badge, Card } from '../components/Ui'

function fmtDuration(ms) {
  if (!ms || ms < 0) return '0m'
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`
  return `${s}s`
}

export default function LivePage() {
  const { me, refreshMe } = useAuth()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')
  const [tick, setTick] = React.useState(0)

  React.useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [])

  async function toggleLive() {
    setBusy(true)
    setError('')
    try {
      await api.setLive(!me?.isLive)
      await refreshMe()
    } catch (e) {
      setError(e?.message || 'Failed')
    } finally {
      setBusy(false)
    }
  }

  const isLive = !!me?.isLive
  const startedAt = me?.startedAt
  const duration = isLive && startedAt ? fmtDuration(Date.now() - startedAt) : '—'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Live</div>
          <div className="muted">Canlı yayın durumunu buradan yönet. (MVP: manuel toggle, sonra platform API ile sync.)</div>
        </div>
      </div>

      {error ? <div className="error">{error}</div> : null}

      <div className="grid3">
        <Card
          title="Live"
          right={<Badge variant={isLive ? 'live' : 'muted'}>{isLive ? 'LIVE' : 'OFF'}</Badge>}
        >
          <div className="muted">Tek butonla yayına gir / durdur.</div>
          <div style={{ marginTop: 12 }}>
            <button className="btn" disabled={busy} onClick={toggleLive}>
              {busy ? 'Working…' : isLive ? 'Stop live' : 'Go live'}
            </button>
          </div>
        </Card>

        <Card title="Live status">
          <div className="muted">Yayında kalma süresi</div>
          <div className="h2" style={{ marginTop: 10 }}>{duration}</div>
          <div className="muted" style={{ marginTop: 6 }}>{isLive ? 'Counting…' : 'Not live'}</div>
        </Card>

        <Card title="Followers">
          <div className="muted">Takipçi sayısı (mock)</div>
          <div className="h2" style={{ marginTop: 10 }}>{me?.followers ?? 0}</div>
          <div className="muted" style={{ marginTop: 6 }}>{me?.verified ? 'Verified creator' : 'Not verified'}</div>
        </Card>
      </div>

      <div style={{ height: 8 }} />

      <Card title="Notlar">
        <div className="muted">
          Bu sayfa sadece canlı yayın durumuna odaklanır. Yayın planı eklemek için Calendar sayfasındaki <strong>+ Add stream</strong> butonunu kullan.
        </div>
      </Card>
    </div>
  )
}
