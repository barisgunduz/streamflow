import React from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Badge, Card, Empty } from '../components/Ui'

export default function FollowingPage() {
  const navigate = useNavigate()
  const [following, setFollowing] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  async function load() {
    const foll = await api.getFollowing()
    const list = (foll.users || []).filter((u) => u.isFollowing)
    setFollowing(list)
  }

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        await load()
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  const list = following || []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Following</div>
          <div className="muted">Sadece takip ettiklerin burada görünür. Yeni kullanıcı bulmak için Search’e geç.</div>
        </div>
        <button className="btn" onClick={() => navigate('/search')}>Search users</button>
      </div>

      {error ? <div className="error">{error}</div> : null}

      <Card title="Following" right={<Badge variant={list.length ? 'default' : 'muted'}>{list.length}</Badge>}>
        {loading ? (
          <div className="muted">Loading…</div>
        ) : list.length ? (
          <div className="list">
            {list.map((u) => (
              <div
                key={u.id}
                className="row"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/u/${u.id}`)}
              >
                <div className="avatar"><img src={u.avatar} alt={u.name} /></div>
                <div className="grow">
                  <div className="row-title">
                    {u.name} {u.isLive ? <span className="dot live" title="Live" /> : null}
                  </div>
                  <div className="muted">{u.bio || '—'}</div>
                </div>
                <Badge variant={u.isLive ? 'live' : 'muted'}>{u.isLive ? 'Live' : 'Offline'}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <Empty title="No following" hint="Search sayfasından kullanıcı bulup profiline girerek Follow yap." />
        )}
      </Card>
    </div>
  )
}
