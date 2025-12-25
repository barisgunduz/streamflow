import { db, PLATFORMS } from './db'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const tokens = new Map() // token -> userId

function makeToken(userId) {
  const t = `mock_${userId}_${Math.random().toString(16).slice(2)}`
  tokens.set(t, userId)
  return t
}

function requireUser(token) {
  const userId = tokens.get(token)
  if (!userId) throw new Error('Unauthorized')
  const user = db.users.find((u) => u.id === userId)
  if (!user) throw new Error('Unauthorized')
  if (db.bans[user.id]) throw new Error('Girişiniz engellendi.')
  return user
}

function safeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    bio: u.bio,
    primaryPlatform: u.primaryPlatform,
    socials: u.socials,
    verified: !!u.verified,
    followers: Number(u.followers || 0),
    isAdmin: !!u.isAdmin
  }
}

function profileCompletion(u) {
  // rough completion score (0-100) based on common profile fields
  let score = 0
  if (u.avatar) score += 15
  if (u.name) score += 10
  if (u.bio && u.bio.trim().length >= 20) score += 25
  const socials = u.socials || {}
  const filledSocials = Object.values(socials).filter((v) => String(v || '').trim()).length
  score += Math.min(25, filledSocials * 5)
  const widgets = db.widgets?.[u.id] || []
  score += Math.min(25, widgets.length * 6)
  return Math.min(100, score)
}

function monthlyStreamsCount(userId) {
  // For demo: count upcoming + past within 30 days window (approx) based on date strings
  // We'll approximate by taking events in the current month.
  const today = nowISODate()
  const monthPrefix = today.slice(0, 7)
  return db.events.filter((e) => e.userId === userId && String(e.date).startsWith(monthPrefix)).length
}

function featuredScore(u) {
  const r = db.featuredRules
  const monthlyStreams = monthlyStreamsCount(u.id)
  const completion = profileCompletion(u)
  const followers = Number(u.followers || 0)
  const verified = !!u.verified
  // eligibility filters
  if (monthlyStreams < r.minMonthlyStreams) return { eligible: false, score: 0, monthlyStreams, completion }
  if (completion < r.minProfileCompletion) return { eligible: false, score: 0, monthlyStreams, completion }
  if (followers < r.minFollowers) return { eligible: false, score: 0, monthlyStreams, completion }
  const score =
    monthlyStreams * r.wMonthlyStreams +
    completion * r.wProfileCompletion +
    (verified ? r.wVerified : 0) +
    followers * r.wFollowers
  return { eligible: score >= r.threshold, score, monthlyStreams, completion }
}

function platformLabel(key) {
  return PLATFORMS.find((p) => p.key === key)?.label || key
}

function nowISODate() {
  const n = new Date()
  const yyyy = n.getFullYear()
  const mm = String(n.getMonth() + 1).padStart(2, '0')
  const dd = String(n.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number)
  return h * 60 + (m || 0)
}

function listUpcomingEvents(withUsers = true) {
  const today = nowISODate()
  const all = db.events
    .filter((e) => e.date >= today)
    .slice()
    .sort((a, b) => (a.date.localeCompare(b.date) || toMinutes(a.start) - toMinutes(b.start)))
    .map((e) =>
      withUsers
        ? { ...e, platformLabel: platformLabel(e.platform), user: safeUser(db.users.find((u) => u.id === e.userId) || {}) }
        : { ...e, platformLabel: platformLabel(e.platform) }
    )
  return all
}

function isUserLive(userId) {
  return !!db.live[userId]?.isLive
}

export const mockApi = {
  async login({ email, password }) {
    await sleep(250)
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (!user || user.password !== password) throw new Error('Invalid credentials')
    if (db.bans[user.id]) throw new Error('Girişiniz engellendi.')
    const token = makeToken(user.id)
    return { token, user: safeUser(user) }
  },

  async register({ email, password, name }) {
    await sleep(280)
    const e = String(email || '').trim().toLowerCase()
    const p = String(password || '').trim()
    const n = String(name || '').trim()
    if (!e || !p || !n) throw new Error('Missing required fields')
    if (db.bannedEmails[e]) throw new Error('Girişiniz engellendi.')
    if (db.users.some((u) => u.email.toLowerCase() === e)) throw new Error('Email already in use')

    const user = {
      id: db._id('u'),
      name: n,
      email: e,
      password: p,
      isAdmin: false,
      avatar: `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(n)}`,
      bio: '',
      primaryPlatform: 'kick',
      socials: { kick: '', twitch: '', youtube: '', tiktok: '', instagram: '' }
    }
    db.users.push(user)
    const token = makeToken(user.id)
    return { token, user: safeUser(user) }
  },

  async getMe(token) {
    await sleep(120)
    const u = requireUser(token)
    return {
      user: {
        ...safeUser(u),
        isLive: isUserLive(u.id),
        startedAt: db.live[u.id]?.startedAt || null,
        profileCompletion: profileCompletion(u),
        widgets: db.widgets?.[u.id] || []
      }
    }
  },

  async updateMe(token, patch) {
    await sleep(180)
    const user = requireUser(token)
    user.name = typeof patch?.name === 'string' ? patch.name : user.name
    user.avatar = typeof patch?.avatar === 'string' ? patch.avatar : user.avatar
    user.bio = typeof patch?.bio === 'string' ? patch.bio : user.bio
    user.primaryPlatform = patch?.primaryPlatform || user.primaryPlatform
    user.socials = { ...user.socials, ...(patch?.socials || {}) }
    return {
      user: {
        ...safeUser(user),
        isLive: isUserLive(user.id),
        startedAt: db.live[user.id]?.startedAt || null,
        profileCompletion: profileCompletion(user),
        widgets: db.widgets?.[user.id] || []
      }
    }
  },

  async updateWidgets(token, widgets) {
    await sleep(180)
    const me = requireUser(token)
    if (!Array.isArray(widgets)) throw new Error('Invalid widgets')
    // basic sanitize
    const cleaned = widgets
      .filter((w) => w && typeof w === 'object')
      .slice(0, 40)
      .map((w) => ({
        id: String(w.id || db._id('w')),
        imageUrl: String(w.imageUrl || '').trim(),
        linkUrl: String(w.linkUrl || '').trim()
      }))
      .filter((w) => w.imageUrl && w.linkUrl)
    db.widgets[me.id] = cleaned
    return { widgets: db.widgets[me.id] }
  },

  async updateAccount(token, patch) {
    await sleep(200)
    const user = requireUser(token)
    const nextEmail = typeof patch?.email === 'string' ? patch.email.trim().toLowerCase() : ''
    const nextPassword = typeof patch?.password === 'string' ? patch.password.trim() : ''

    if (nextEmail) {
      if (db.bannedEmails[nextEmail]) throw new Error('Girişiniz engellendi.')
      const exists = db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === nextEmail)
      if (exists) throw new Error('Email already in use')
      user.email = nextEmail
    }
    if (nextPassword) user.password = nextPassword

    return {
      user: {
        ...safeUser(user),
        isLive: isUserLive(user.id),
        startedAt: db.live[user.id]?.startedAt || null,
        profileCompletion: profileCompletion(user),
        widgets: db.widgets?.[user.id] || []
      }
    }
  },

  async getUserProfile(token, userId) {
    await sleep(180)
    const me = requireUser(token)
    const u = db.users.find((x) => x.id === userId && !x.isAdmin)
    if (!u) throw new Error('User not found')

    const isFollowing = db.follows.some((f) => f.userId === me.id && f.followedUserId === u.id)
    const events = listUpcomingEvents(false).filter((e) => e.userId === u.id)
    return {
      user: {
        ...safeUser(u),
        isLive: isUserLive(u.id),
        startedAt: db.live[u.id]?.startedAt || null,
        isFollowing,
        profileCompletion: profileCompletion(u),
        widgets: db.widgets?.[u.id] || []
      },
      events: events.map((e) => ({ ...e, platformLabel: platformLabel(e.platform) }))
    }
  },

  async getHome(token) {
    await sleep(180)
    const me = requireUser(token)

    const followingIds = db.follows.filter((f) => f.userId === me.id).map((f) => f.followedUserId)

    const liveNow = db.users
      .filter((u) => !u.isAdmin)
      .filter((u) => isUserLive(u.id))
      .map((u) => ({ ...safeUser(u), isLive: true, startedAt: db.live[u.id]?.startedAt }))

    const upcoming = listUpcomingEvents(true).slice(0, 60)
    const myUpcoming = upcoming.filter((e) => followingIds.includes(e.userId))

    // Featured creators: not followed, not me, eligible per rules
    const candidates = db.users
      .filter((u) => !u.isAdmin)
      .filter((u) => u.id !== me.id)
      .filter((u) => !followingIds.includes(u.id))
      .map((u) => ({ u, ...featuredScore(u) }))
      .filter((x) => x.eligible)
      .sort((a, b) => b.score - a.score)

    const featured = candidates.slice(0, 8).map((x) => {
      const next = upcoming.find((e) => e.userId === x.u.id) || null
      return {
        user: {
          ...safeUser(x.u),
          isLive: isUserLive(x.u.id),
          startedAt: db.live[x.u.id]?.startedAt || null,
          profileCompletion: profileCompletion(x.u)
        },
        score: x.score,
        nextEvent: next
      }
    })

    return {
      liveNow,
      upcoming,
      myUpcoming,
      featured
    }
  },

  async getCalendar(token) {
    await sleep(200)
    const me = requireUser(token)
    const followingIds = db.follows.filter((f) => f.userId === me.id).map((f) => f.followedUserId)
    const all = listUpcomingEvents(true)
    const following = all.filter((e) => followingIds.includes(e.userId))
    const mine = all.filter((e) => e.userId === me.id)
    return { all, following, mine }
  },

  async createEvent(token, payload) {
    await sleep(220)
    const me = requireUser(token)
    const date = String(payload?.date || '').trim()
    const start = String(payload?.start || '').trim()
    const end = String(payload?.end || '').trim()
    const title = String(payload?.title || '').trim()
    const content = String(payload?.content || '').trim()
    const platform = String(payload?.platform || '').trim()
    if (!date || !start || !title || !platform) throw new Error('Missing required fields')

    const url = me.socials?.[platform] || ''

    const ev = {
      id: db._id('ev'),
      userId: me.id,
      date,
      start,
      end: end || '',
      title,
      content,
      platform,
      url
    }
    db.events.push(ev)
    return { event: { ...ev, platformLabel: platformLabel(platform), user: safeUser(me) } }
  },

  async getFollowing(token) {
    await sleep(160)
    const me = requireUser(token)
    const followingIds = new Set(db.follows.filter((f) => f.userId === me.id).map((f) => f.followedUserId))
    const users = db.users
      .filter((u) => !u.isAdmin)
      .filter((u) => followingIds.has(u.id))
      .map((u) => ({ ...safeUser(u), isFollowing: true, isLive: isUserLive(u.id), startedAt: db.live[u.id]?.startedAt || null }))
    return { users }
  },

  async searchUsers(token, query) {
    await sleep(170)
    requireUser(token)
    const q = String(query || '').trim().toLowerCase()
    const list = db.users
      .filter((u) => !u.isAdmin)
      .filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      .map((u) => ({ ...safeUser(u), isLive: isUserLive(u.id) }))
    return { users: list }
  },

  async follow(token, followedUserId) {
    await sleep(110)
    const me = requireUser(token)
    if (me.id === followedUserId) throw new Error("You can't follow yourself")
    const exists = db.follows.some((f) => f.userId === me.id && f.followedUserId === followedUserId)
    if (!exists) db.follows.push({ userId: me.id, followedUserId })
    return { ok: true }
  },

  async unfollow(token, followedUserId) {
    await sleep(110)
    const me = requireUser(token)
    db.follows = db.follows.filter((f) => !(f.userId === me.id && f.followedUserId === followedUserId))
    return { ok: true }
  },

  async setLive(token, isLive) {
    await sleep(170)
    const me = requireUser(token)
    if (isLive) db.live[me.id] = { isLive: true, startedAt: Date.now() }
    else delete db.live[me.id]
    return { ok: true, isLive: !!isLive }
  },

  // -----------------
  // Admin endpoints
  // -----------------

  async adminSummary(token) {
    await sleep(180)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')

    const totalUsers = db.users.filter((u) => !u.isAdmin).length
    const totalEvents = db.events.length
    const liveNow = Object.keys(db.live).length
    const banned = Object.keys(db.bans).length

    return {
      stats: {
        totalUsers,
        totalEvents,
        liveNow,
        banned
      },
      recentErrors: db.errors.slice().sort((a, b) => b.at - a.at).slice(0, 20)
    }
  },

  async adminUsers(token) {
    await sleep(160)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    return {
      users: db.users
        .filter((u) => !u.isAdmin)
        .map((u) => ({
          ...safeUser(u),
          isLive: isUserLive(u.id),
          banned: !!db.bans[u.id],
          banReason: db.bans[u.id]?.reason || ''
        }))
    }
  },

  async banUser(token, userId, reason) {
    await sleep(150)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    db.bans[userId] = { reason: String(reason || 'Policy'), at: Date.now() }
    const u = db.users.find((x) => x.id === userId)
    if (u?.email) db.bannedEmails[u.email.toLowerCase()] = true
    delete db.live[userId]
    db.errors.push({ id: db._id('err'), at: Date.now(), type: 'moderation', message: `User banned: ${userId} (${reason || 'Policy'})`, severity: 'warn' })
    return { ok: true }
  },

  async unbanUser(token, userId) {
    await sleep(150)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    const u = db.users.find((x) => x.id === userId)
    delete db.bans[userId]
    if (u?.email) delete db.bannedEmails[u.email.toLowerCase()]
    db.errors.push({ id: db._id('err'), at: Date.now(), type: 'moderation', message: `User unbanned: ${userId}`, severity: 'info' })
    return { ok: true }
  },

  async verifyUser(token, userId, verified) {
    await sleep(140)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    const u = db.users.find((x) => x.id === userId && !x.isAdmin)
    if (!u) throw new Error('User not found')
    u.verified = !!verified
    db.errors.push({ id: db._id('err'), at: Date.now(), type: 'moderation', message: `User verified toggled: ${userId} => ${!!verified}`, severity: 'info' })
    return { ok: true, verified: !!verified }
  },

  async adminGetFeaturedRules(token) {
    await sleep(120)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    return { rules: { ...db.featuredRules } }
  },

  async adminUpdateFeaturedRules(token, patch) {
    await sleep(160)
    const me = requireUser(token)
    if (!me.isAdmin) throw new Error('Forbidden')
    const p = patch || {}
    const keys = Object.keys(db.featuredRules)
    for (const k of keys) {
      if (p[k] === undefined) continue
      const v = Number(p[k])
      if (!Number.isFinite(v)) continue
      db.featuredRules[k] = v
    }
    db.errors.push({ id: db._id('err'), at: Date.now(), type: 'config', message: 'Featured rules updated', severity: 'info' })
    return { rules: { ...db.featuredRules } }
  }
}
