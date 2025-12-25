import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { Badge, Card, Empty } from '../components/Ui'

export default function SearchPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = React.useState(params.get('q') || '')
  const [data, setData] = React.useState({ users: [] })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  async function runSearch(query) {
    setError('')
    setLoading(true)
    try {
      const res = await api.searchUsers(query)
      setData(res)
    } catch (e) {
      setError(e?.message || 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    const initial = params.get('q') || ''
    if (initial.trim()) runSearch(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    setParams({ q })
    if (q.trim()) await runSearch(q)
    else setData({ users: [] })
  }

  const users = data?.users || []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Search</div>
          <div className="muted">Kullanıcı adı ile ara, profile girip takip et.</div>
        </div>
      </div>

      <Card title="Search users">
        <form className="row" onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Nickname / email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn" disabled={loading} type="submit">Search</button>
        </form>
        {error ? <div className="error" style={{ marginTop: 12 }}>{error}</div> : null}
      </Card>

      <Card title="Results" right={<Badge variant={users.length ? 'default' : 'muted'}>{users.length}</Badge>}>
        {loading ? (
          <div className="muted">Loading…</div>
        ) : users.length ? (
          <div className="list">
            {users.map((u) => (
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
                <Badge variant="muted">View</Badge>
              </div>
            ))}
          </div>
        ) : (
          <Empty title="No results" hint="Bir şeyler yazıp ara." />
        )}
      </Card>
    </div>
  )
}
