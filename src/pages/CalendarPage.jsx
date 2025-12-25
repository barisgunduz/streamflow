import React from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../components/AuthProvider'
import { Badge, Card, Empty, Modal } from '../components/Ui'
import { PLATFORMS } from '../mock/db'

function isoToday() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function defaultDate() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function eventUrl(e) {
  return e?.url || e?.user?.socials?.[e?.platform] || '#'
}

export default function CalendarPage() {
  const { me } = useAuth()
  const [mode, setMode] = React.useState('month') // month | list

  const [data, setData] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    date: defaultDate(),
    start: '21:00',
    end: '',
    title: '',
    content: '',
    platform: me?.primaryPlatform || 'kick'
  })

  async function reload() {
    const res = await api.getCalendar()
    setData(res)
  }

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        const res = await api.getCalendar()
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

  React.useEffect(() => {
    setForm((f) => ({ ...f, platform: me?.primaryPlatform || f.platform }))
  }, [me?.primaryPlatform])

  if (loading) return <div className="page">Loading…</div>
  if (error) return <div className="page"><div className="error">{error}</div></div>

  const followingEvents = (data?.following || []).slice().sort((a, b) => (a.date.localeCompare(b.date) || a.start.localeCompare(b.start)))
  const eventsByDate = new Map()
  for (const e of followingEvents) {
    if (!eventsByDate.has(e.date)) eventsByDate.set(e.date, [])
    eventsByDate.get(e.date).push(e)
  }

  const today = isoToday()
  const todayList = (eventsByDate.get(today) || []).slice().sort((a, b) => a.start.localeCompare(b.start))

  async function create() {
    setSaving(true)
    setError('')
    try {
      await api.createEvent(form)
      await reload()
      setOpen(false)
      setForm((f) => ({ ...f, title: '', content: '', end: '' }))
    } catch (e) {
      setError(e?.message || 'Failed to create')
    } finally {
      setSaving(false)
    }
  }

  const platformUrl = me?.socials?.[form.platform]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Calendar</div>
          <div className="muted">Takip ettiklerinin yayın takvimi. Aylık takvim veya bugünün listesi.</div>
        </div>
        <div className="seg" style={{ flexWrap: 'wrap' }}>
          <button className={mode === 'month' ? 'seg-btn active' : 'seg-btn'} onClick={() => setMode('month')}>Calendar view</button>
          <button className={mode === 'list' ? 'seg-btn active' : 'seg-btn'} onClick={() => setMode('list')}>List view</button>
          <button className="btn" onClick={() => setOpen(true)}>+ Add stream</button>
        </div>
      </div>

      {mode === 'month' ? (
        <Card
          title="Calendar view"
        >
          <div className="fc-wrap">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              height="auto"
              firstDay={1}
              headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
              events={followingEvents.map((e) => ({
                id: String(e.id),
                title: `${e.start} · ${e.user?.name || 'Unknown'} · ${e.title || 'Stream'}`,
                start: `${e.date}T${e.start || '00:00'}:00`,
                extendedProps: { url: eventUrl(e), userId: e.user?.id }
              }))}
              eventClick={(info) => {
                const url = info?.event?.extendedProps?.url
                if (url && url !== '#') window.open(url, '_blank', 'noopener,noreferrer')
              }}
            />
          </div>
        </Card>
      ) : (
        <Card title={`Today (${today})`} right={<Badge variant={todayList.length ? 'default' : 'muted'}>{todayList.length || 'none'}</Badge>}>
          {todayList.length ? (
            <div className="list">
              {todayList.map((e) => (
                <div className="row" key={e.id}>
                  <Link className="avatar" to={`/u/${e.user?.id}`} title="Profile"><img src={e.user?.avatar} alt={e.user?.name} /></Link>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row-title" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="muted">{e.start}{e.end ? `-${e.end}` : ''}</span>
                      <a className="link" href={eventUrl(e)} target="_blank" rel="noreferrer">{e.title}</a>
                    </div>
                    <div className="muted" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Link className="link" to={`/u/${e.user?.id}`}>{e.user?.name}</Link>
                      <span>•</span>
                      <span>{e.platformLabel}</span>
                      {e.content ? (<><span>•</span><span>{e.content}</span></>) : null}
                    </div>
                  </div>
                  <a className="btn btn-small" href={eventUrl(e)} target="_blank" rel="noreferrer">İzle</a>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No streams today" hint="Switch to Calendar view to see other days." />
          )}
        </Card>
      )}

      {open ? (
        <Modal
          title="Add stream to calendar"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn" disabled={saving} onClick={create}>{saving ? 'Saving…' : 'Add'}</button>
            </>
          }
        >
          <div className="form">
            <label className="label">
              Date
              <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <label className="label" style={{ flex: 1 }}>
                Start
                <input className="input" type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </label>
              <label className="label" style={{ flex: 1 }}>
                End (optional)
                <input className="input" type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
              </label>
            </div>
            <label className="label">
              Stream title
              <input className="input" placeholder="e.g. This or That" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="label">
              Content (what will you do?)
              <input className="input" placeholder="e.g. Q&A, çekiliş, sohbet" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </label>
            <label className="label">
              Platform
              <select className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {PLATFORMS.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </label>
            <div className="muted" style={{ fontSize: 12 }}>
              Stream link is pulled from your socials: {platformUrl ? (
                <a className="link" href={platformUrl} target="_blank" rel="noreferrer">{platformUrl}</a>
              ) : (
                <span>No link found for this platform. Add it in Settings.</span>
              )}
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
