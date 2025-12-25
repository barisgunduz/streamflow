import React from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../components/AuthProvider'
import { Badge, Card, Divider, Empty } from '../components/Ui'

function channelUrl(user) {
  const p = user?.primaryPlatform
  return (p && user?.socials?.[p]) || Object.values(user?.socials || {}).find(Boolean) || '#'
}

function eventUrl(e) {
  // prefer event url, then user primary socials
  return e?.url || channelUrl(e?.user)
}

function fmtSince(ts) {
  if (!ts) return ''
  const mins = Math.max(1, Math.floor((Date.now() - ts) / 60000))
  return `${mins}m ago`
}

export default function HomePage() {
  const { me } = useAuth()
  const [data, setData] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        const res = await api.getHome()
        if (!cancelled) setData(res)
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <div className="page">Loading…</div>
  if (error) return <div className="page"><div className="error">{error}</div></div>

  const liveNow = data?.liveNow || []
  const myUpcoming = data?.myUpcoming || []
  const featured = data?.featured || []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Home</div>
          <div className="muted">Welcome back, {me?.name}. Track live streams and upcoming schedules.</div>
        </div>
        <div className="pill">API mode: <strong>{import.meta.env.VITE_API_MODE || 'mock'}</strong></div>
      </div>

      <div className="grid2">
        <Card
          title="Live now"
          right={<Badge variant={liveNow.length ? 'live' : 'muted'}>{liveNow.length ? `${liveNow.length} live` : 'none'}</Badge>}
        >
          {liveNow.length ? (
            <div className="list">
              {liveNow.map((u) => (
                <div className="row" key={u.id}>
                  <Link className="avatar" to={`/u/${u.id}`} title="Profile">
                    <img src={u.avatar} alt={u.name} />
                  </Link>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row-title" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <Link to={`/u/${u.id}`} className="link">{u.name}</Link>
                      <span className="dot live" />
                    </div>
                    <div className="muted">started {fmtSince(u.startedAt)}</div>
                  </div>
                  <a className="btn btn-small" href={channelUrl(u)} target="_blank" rel="noreferrer">İzle</a>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No one is live right now" hint="(In mock mode, you can log in as streamer and toggle live.)" />
          )}
        </Card>

        <Card
          title="Upcoming (following)"
          right={<Badge variant={myUpcoming.length ? 'default' : 'muted'}>{myUpcoming.length ? `${myUpcoming.length} items` : 'none'}</Badge>}
        >
          {myUpcoming.length ? (
            <div className="list">
              {myUpcoming.slice(0, 8).map((e) => (
                <div className="row" key={e.id}>
                  <Link className="avatar" to={`/u/${e.user?.id}`} title="Profile">
                    <img src={e.user?.avatar} alt={e.user?.name} />
                  </Link>
                  <div className="grow">
                    <div className="row-title">
                      <a className="link" href={eventUrl(e)} target="_blank" rel="noreferrer">{e.title}</a>
                    </div>
                    <div className="muted">
                      {e.date} • {e.start}{e.end ? `-${e.end}` : ''} • <Link className="link" to={`/u/${e.user?.id}`}>{e.user?.name}</Link>
                    </div>
                  </div>
                  <a className="btn btn-small" href={eventUrl(e)} target="_blank" rel="noreferrer">İzle</a>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No upcoming streams from followed creators" hint="Go to Following and follow a few streamers." />
          )}
          <Divider />
          <div className="muted">Tip: switch to the Calendar page for a full week view.</div>
        </Card>
      </div>

      <Card
        title="Featured"
        right={<Badge variant={featured.length ? 'default' : 'muted'}>{featured.length ? `${featured.length} creators` : 'none'}</Badge>}
      >
        {featured.length ? (
          <div className="grid3">
            {featured.map((x) => (
              <div key={x.user.id} className="featured">
                <div className="featured-head">
                  <Link to={`/u/${x.user.id}`} className="avatar" title="Profile">
                    <img src={x.user.avatar} alt={x.user.name} />
                  </Link>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row-title" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <Link to={`/u/${x.user.id}`} className="link">{x.user.name}</Link>
                      {x.user.verified ? <Badge variant="default">Verified</Badge> : null}
                    </div>
                    <div className="muted">Score: {Math.round(x.score)}</div>
                  </div>
                </div>

                {x.nextEvent ? (
                  <div className="featured-body">
                    <div className="muted">Next stream</div>
                    <div className="row-title" style={{ marginTop: 4 }}>{x.nextEvent.title}</div>
                    <div className="muted">{x.nextEvent.date} • {x.nextEvent.start}{x.nextEvent.end ? `-${x.nextEvent.end}` : ''}</div>
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <a className="btn btn-small" href={eventUrl(x.nextEvent)} target="_blank" rel="noreferrer">İzle</a>
                      <Link className="btn btn-ghost btn-small" to={`/u/${x.user.id}`}>Profile</Link>
                    </div>
                  </div>
                ) : (
                  <div className="featured-body">
                    <div className="muted">No upcoming stream scheduled yet.</div>
                    <div style={{ marginTop: 10 }}>
                      <Link className="btn btn-ghost btn-small" to={`/u/${x.user.id}`}>Profile</Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <Empty title="No featured creators yet" hint="Admin panel can adjust featured rules." />
        )}
      </Card>
    </div>
  )
}
