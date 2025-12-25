import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../components/AuthProvider'
import { Badge, Card, Empty } from '../components/Ui'
import { PLATFORMS } from '../mock/db'

function channelUrl(user) {
  const p = user?.primaryPlatform
  return (p && user?.socials?.[p]) || Object.values(user?.socials || {}).find(Boolean) || ''
}

function platformIcon(key) {
  // minimal icons without extra deps
  const m = {
    kick: '🟩',
    twitch: '🟪',
    youtube: '🔴',
    instagram: '🟣',
    tiktok: '⚫',
    twitter: '🔵',
    discord: '💬'
  }
  return m[key] || '🔗'
}

export default function ProfilePage() {
  const { me } = useAuth()
  const { userId } = useParams()
  const navigate = useNavigate()

  const targetId = userId || me?.id
  const isSelf = !!me?.id && targetId === me.id

  const [user, setUser] = React.useState(null)
  const [events, setEvents] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  async function load() {
    if (!targetId) return
    setLoading(true)
    setError('')
    try {
      const res = await api.getUserProfile(targetId)
      setUser(res.user)
      setEvents(res.events || [])
    } catch (e) {
      setError(e?.message || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId])

  async function toggleFollow() {
    if (!user || isSelf) return
    setError('')
    try {
      if (user.isFollowing) await api.unfollow(user.id)
      else await api.follow(user.id)
      await load()
    } catch (e) {
      setError(e?.message || 'Failed')
    }
  }

  const sorted = (events || []).slice().sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Profile</div>
          <div className="muted">Herkese açık profil sayfası. Takip etmek için Follow’a bas.</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {!isSelf ? (
            <button className={user?.isFollowing ? 'btn btn-ghost' : 'btn'} onClick={toggleFollow} disabled={loading}>
              {user?.isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          ) : (
            <button className="btn" onClick={() => navigate('/settings')}>Edit profile</button>
          )}
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>

      {error ? <div className="error">{error}</div> : null}

      {loading ? (
        <div className="muted">Loading…</div>
      ) : user ? (
        <>
          <Card
            title="Channel"
            right={
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {user.verified ? <Badge variant="default">Verified</Badge> : null}
                {user.isLive ? <Badge variant="live">LIVE</Badge> : <Badge variant="muted">Offline</Badge>}
              </div>
            }
          >
            <div className="profile" style={{ alignItems: 'flex-start' }}>
              <div className="avatar big"><img src={user.avatar} alt={user.name} /></div>
              <div style={{ width: '100%' }}>
                <div className="profile-name" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 900, fontSize: 18 }}>{user.name}</span>
                  {channelUrl(user) ? (
                    <a className="btn btn-small" href={channelUrl(user)} target="_blank" rel="noreferrer">İzle</a>
                  ) : null}
                </div>
                <div className="muted" style={{ marginTop: 6 }}>{user.bio || '—'}</div>

                <div className="tags" style={{ marginTop: 12 }}>
                  {Object.entries(user.socials || {})
                    .filter(([, v]) => String(v || '').trim())
                    .map(([k, v]) => (
                      <a key={k} className="tag" href={v} target="_blank" rel="noreferrer" title={k}>
                        <span style={{ marginRight: 6 }}>{platformIcon(k)}</span>
                        {PLATFORMS.find((p) => p.key === k)?.label || k}
                      </a>
                    ))}
                </div>

                <div className="divider" />

                <div className="muted" style={{ fontSize: 12 }}>
                  Profile completion: <strong>{Math.round(user.profileCompletion || 0)}%</strong> • Followers: <strong>{user.followers ?? 0}</strong>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Widgets" right={<Badge variant={(user.widgets || []).length ? 'default' : 'muted'}>{(user.widgets || []).length || '—'}</Badge>}>
            {(user.widgets || []).length ? (
              <div className="grid4">
                {(user.widgets || []).map((w) => (
                  <a key={w.id} className="widget-card" href={w.linkUrl} target="_blank" rel="noreferrer">
                    <img className="widget-img" src={w.imageUrl} alt="widget" />
                    <div className="widget-caption">{w.linkUrl}</div>
                  </a>
                ))}
              </div>
            ) : (
              <Empty
                title="No widgets yet"
                hint={isSelf ? 'Settings sayfasından widget ekleyebilirsin (donate, sponsor, link vb.).' : 'Bu kullanıcı henüz widget eklemedi.'}
              />
            )}
          </Card>

          <Card
            title="Upcoming streams"
            right={<Badge variant={sorted.length ? 'default' : 'muted'}>{sorted.length ? `${sorted.length}` : '—'}</Badge>}
          >
            {sorted.length ? (
              <div className="list">
                {sorted.slice(0, 30).map((e) => (
                  <div className="row" key={e.id}>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="row-title">{e.date} • {e.start}{e.end ? `-${e.end}` : ''} • {e.title}</div>
                      <div className="muted">{e.content || '—'} • {e.platformLabel}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <a className="btn btn-small" href={e.url || channelUrl(user)} target="_blank" rel="noreferrer">İzle</a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No upcoming streams" hint={isSelf ? 'Calendar sayfasından yayın planı ekle.' : 'Bu kullanıcı henüz yayın planı eklemedi.'} />
            )}
          </Card>

          {!userId ? (
            <Card title="Tip">
              <div className="muted">Kullanıcı aramak için <Link className="link" to="/search">Search</Link> sayfasını kullan.</div>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
