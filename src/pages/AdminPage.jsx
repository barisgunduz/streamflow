import React from 'react'
import { api } from '../api/client'
import { Badge, Card, Empty, Modal } from '../components/Ui'

function fmtTime(ts) {
  const d = new Date(ts)
  return d.toLocaleString()
}

export default function AdminPage() {
  const [summary, setSummary] = React.useState(null)
  const [users, setUsers] = React.useState(null)
  const [rules, setRules] = React.useState(null)

  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const [ban, setBan] = React.useState(null)
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  async function reload() {
    const [s, u, r] = await Promise.all([api.adminSummary(), api.adminUsers(), api.adminGetFeaturedRules()])
    setSummary(s)
    setUsers(u)
    setRules(r.rules)
  }

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        await reload()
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

  async function doBan(userId) {
    setBusy(true)
    setError('')
    try {
      await api.banUser(userId, reason || 'Policy')
      setBan(null)
      setReason('')
      await reload()
    } catch (e) {
      setError(e?.message || 'Ban failed')
    } finally {
      setBusy(false)
    }
  }

  async function doUnban(userId) {
    setBusy(true)
    setError('')
    try {
      await api.unbanUser(userId)
      await reload()
    } catch (e) {
      setError(e?.message || 'Unban failed')
    } finally {
      setBusy(false)
    }
  }

  async function doVerify(userId, verified) {
    setBusy(true)
    setError('')
    try {
      await api.verifyUser(userId, verified)
      await reload()
    } catch (e) {
      setError(e?.message || 'Verify failed')
    } finally {
      setBusy(false)
    }
  }

  async function saveRules() {
    if (!rules) return
    setBusy(true)
    setError('')
    try {
      await api.adminUpdateFeaturedRules(rules)
      await reload()
    } catch (e) {
      setError(e?.message || 'Failed to save rules')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="page">Loading…</div>

  const stats = summary?.stats
  const errorList = summary?.recentErrors || []
  const list = users?.users || []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Admin</div>
          <div className="muted">Moderation + featured rules (MVP). Admin panel görünür olmaz; sadece admin kullanıcıyla giriş yapılınca sidebar’da çıkar.</div>
        </div>
        <button className="btn" disabled={busy} onClick={saveRules}>{busy ? 'Saving…' : 'Save featured rules'}</button>
      </div>

      {error ? <div className="error">{error}</div> : null}

      <div className="grid2">
        <Card title="Overview">
          <div className="list">
            <div className="row">
              <div className="grow">
                <div className="row-title">Total users</div>
                <div className="muted">Non-admin accounts</div>
              </div>
              <Badge variant="muted">{stats?.totalUsers ?? '—'}</Badge>
            </div>
            <div className="row">
              <div className="grow">
                <div className="row-title">Total scheduled streams</div>
                <div className="muted">Upcoming items</div>
              </div>
              <Badge variant="muted">{stats?.totalEvents ?? '—'}</Badge>
            </div>
            <div className="row">
              <div className="grow">
                <div className="row-title">Live now</div>
                <div className="muted">Manual toggles in demo</div>
              </div>
              <Badge variant={stats?.liveNow ? 'live' : 'muted'}>{stats?.liveNow ?? 0}</Badge>
            </div>
            <div className="row">
              <div className="grow">
                <div className="row-title">Banned users</div>
                <div className="muted">Moderation state</div>
              </div>
              <Badge variant={stats?.banned ? 'default' : 'muted'}>{stats?.banned ?? 0}</Badge>
            </div>
          </div>
        </Card>

        <Card title="Recent errors" right={<Badge variant={errorList.length ? 'default' : 'muted'}>{errorList.length}</Badge>}>
          {errorList.length ? (
            <div className="list">
              {errorList.slice(0, 10).map((e) => (
                <div className="row" key={e.id}>
                  <div className="grow">
                    <div className="row-title">{e.type} • {e.severity}</div>
                    <div className="muted">{e.message}</div>
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>{fmtTime(e.at)}</div>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No errors" hint="In mock DB we keep a small list." />
          )}
        </Card>
      </div>

      <Card
        title="Featured rules"
        right={<Badge variant="muted">Home › Featured</Badge>}
      >
        <div className="muted" style={{ marginBottom: 10 }}>
          Featured puanı = (monthlyStreams * weight) + (profileCompletion% * weight) + (followers * weight) + (verified? bonus).
          Puan threshold üzerindeyse ve minimum şartlar sağlanıyorsa Featured listesine girer.
        </div>

        <div className="grid2">
          <div className="form">
            <label className="label">
              Threshold
              <input className="input" type="number" value={rules?.threshold ?? 0} onChange={(e) => setRules((r) => ({ ...r, threshold: Number(e.target.value) }))} />
            </label>
            <label className="label">
              Min monthly streams
              <input className="input" type="number" value={rules?.minMonthlyStreams ?? 0} onChange={(e) => setRules((r) => ({ ...r, minMonthlyStreams: Number(e.target.value) }))} />
            </label>
            <label className="label">
              Min profile completion (%)
              <input className="input" type="number" value={rules?.minProfileCompletion ?? 0} onChange={(e) => setRules((r) => ({ ...r, minProfileCompletion: Number(e.target.value) }))} />
            </label>
            <label className="label">
              Min followers
              <input className="input" type="number" value={rules?.minFollowers ?? 0} onChange={(e) => setRules((r) => ({ ...r, minFollowers: Number(e.target.value) }))} />
            </label>
          </div>

          <div className="form">
            <label className="label">
              Weight: monthly streams
              <input className="input" type="number" step="0.1" value={rules?.weights?.monthlyStreams ?? 0} onChange={(e) => setRules((r) => ({ ...r, weights: { ...(r?.weights || {}), monthlyStreams: Number(e.target.value) } }))} />
            </label>
            <label className="label">
              Weight: profile completion
              <input className="input" type="number" step="0.1" value={rules?.weights?.profileCompletion ?? 0} onChange={(e) => setRules((r) => ({ ...r, weights: { ...(r?.weights || {}), profileCompletion: Number(e.target.value) } }))} />
            </label>
            <label className="label">
              Weight: followers
              <input className="input" type="number" step="0.1" value={rules?.weights?.followers ?? 0} onChange={(e) => setRules((r) => ({ ...r, weights: { ...(r?.weights || {}), followers: Number(e.target.value) } }))} />
            </label>
            <label className="label">
              Verified bonus
              <input className="input" type="number" step="0.1" value={rules?.verifiedBonus ?? 0} onChange={(e) => setRules((r) => ({ ...r, verifiedBonus: Number(e.target.value) }))} />
            </label>
          </div>
        </div>
      </Card>

      <Card title="Users" right={<Badge variant={list.length ? 'default' : 'muted'}>{list.length}</Badge>}>
        {list.length ? (
          <div className="list">
            {list.map((u) => (
              <div className="row" key={u.id}>
                <div className="avatar"><img src={u.avatar} alt={u.name} /></div>
                <div className="grow">
                  <div className="row-title" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {u.name}
                    {u.verified ? <Badge variant="default">Verified</Badge> : null}
                    {u.isLive ? <span className="dot live" /> : null}
                  </div>
                  <div className="muted">{u.email}</div>
                  {u.banned ? <div className="muted" style={{ fontSize: 12 }}>Banned: {u.banReason || 'Policy'}</div> : null}
                </div>

                <div className="col" style={{ alignItems: 'flex-end', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <button
                      className={u.verified ? 'btn btn-ghost btn-small' : 'btn btn-small'}
                      disabled={busy}
                      onClick={() => doVerify(u.id, !u.verified)}
                    >
                      {u.verified ? 'Unverify' : 'Verify'}
                    </button>

                    {u.banned ? (
                      <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => doUnban(u.id)}>Unban</button>
                    ) : (
                      <button className="btn btn-small" disabled={busy} onClick={() => setBan(u)}>Ban</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty title="No users" />
        )}
      </Card>

      {ban ? (
        <Modal
          title={`Ban user: ${ban.name}`}
          onClose={() => setBan(null)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setBan(null)}>Cancel</button>
              <button className="btn" disabled={busy} onClick={() => doBan(ban.id)}>{busy ? 'Working…' : 'Ban'}</button>
            </>
          }
        >
          <div className="form">
            <label className="label">
              Reason
              <input className="input" placeholder="e.g. spam, harassment" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <div className="muted" style={{ fontSize: 12 }}>Real sürümde: ban log, token revoke, notification, email blok vb.</div>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
