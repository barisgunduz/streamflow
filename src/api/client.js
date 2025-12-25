import { mockApi } from '../mock/mockApi'

const MODE = import.meta.env.VITE_API_MODE || 'mock'

let _token = ''

function http(baseUrl) {
  async function req(path, { method = 'GET', body } = {}) {
    const res = await fetch(baseUrl + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...( _token ? { Authorization: `Bearer ${_token}` } : {} )
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(text || `HTTP ${res.status}`)
    }
    return res.json()
  }
  return {
    login: (payload) => req('/auth/login', { method: 'POST', body: payload }),
    register: (payload) => req('/auth/register', { method: 'POST', body: payload }),
    getMe: () => req('/me'),
    updateMe: (patch) => req('/me', { method: 'PUT', body: patch }),
    updateAccount: (patch) => req('/account', { method: 'PUT', body: patch }),
    updateWidgets: (widgets) => req('/widgets', { method: 'PUT', body: { widgets } }),
    getHome: () => req('/home'),
    getCalendar: () => req('/calendar'),
    createEvent: (payload) => req('/events', { method: 'POST', body: payload }),
    getFollowing: () => req('/following'),
    searchUsers: (q) => req(`/users?query=${encodeURIComponent(q || '')}`),
    getUserProfile: (userId) => req(`/users/${encodeURIComponent(userId)}`),
    follow: (userId) => req(`/follow/${userId}`, { method: 'POST' }),
    unfollow: (userId) => req(`/follow/${userId}`, { method: 'DELETE' }),
    setLive: (isLive) => req('/live', { method: 'POST', body: { isLive } }),
    adminSummary: () => req('/admin/summary'),
    adminUsers: () => req('/admin/users'),
    banUser: (userId, reason) => req(`/admin/ban/${userId}`, { method: 'POST', body: { reason } }),
    unbanUser: (userId) => req(`/admin/ban/${userId}`, { method: 'DELETE' }),
    verifyUser: (userId, verified) => req(`/admin/verify/${userId}`, { method: 'POST', body: { verified } }),
    adminGetFeaturedRules: () => req('/admin/featured-rules'),
    adminUpdateFeaturedRules: (patch) => req('/admin/featured-rules', { method: 'PUT', body: patch })
  }
}

const realApi = http(import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api')

export const api = {
  setToken(t) {
    _token = t || ''
  },
  async login(payload) {
    return MODE === 'mock' ? mockApi.login(payload) : realApi.login(payload)
  },
  async register(payload) {
    return MODE === 'mock' ? mockApi.register(payload) : realApi.register(payload)
  },
  async getMe() {
    return MODE === 'mock' ? mockApi.getMe(_token) : realApi.getMe()
  },
  async updateMe(patch) {
    return MODE === 'mock' ? mockApi.updateMe(_token, patch) : realApi.updateMe(patch)
  },
  async updateAccount(patch) {
    return MODE === 'mock' ? mockApi.updateAccount(_token, patch) : realApi.updateAccount(patch)
  },
  async updateWidgets(widgets) {
    return MODE === 'mock' ? mockApi.updateWidgets(_token, widgets) : realApi.updateWidgets(widgets)
  },
  async getHome() {
    return MODE === 'mock' ? mockApi.getHome(_token) : realApi.getHome()
  },
  async getCalendar() {
    return MODE === 'mock' ? mockApi.getCalendar(_token) : realApi.getCalendar()
  },
  async getFollowing() {
    return MODE === 'mock' ? mockApi.getFollowing(_token) : realApi.getFollowing()
  },
  async createEvent(payload) {
    return MODE === 'mock' ? mockApi.createEvent(_token, payload) : realApi.createEvent(payload)
  },
  async searchUsers(query) {
    return MODE === 'mock' ? mockApi.searchUsers(_token, query) : realApi.searchUsers(query)
  },
  async getUserProfile(userId) {
    return MODE === 'mock' ? mockApi.getUserProfile(_token, userId) : realApi.getUserProfile(userId)
  },
  async follow(streamerId) {
    return MODE === 'mock' ? mockApi.follow(_token, streamerId) : realApi.follow(streamerId)
  },
  async unfollow(streamerId) {
    return MODE === 'mock' ? mockApi.unfollow(_token, streamerId) : realApi.unfollow(streamerId)
  },
  async setLive(isLive) {
    return MODE === 'mock' ? mockApi.setLive(_token, isLive) : realApi.setLive(isLive)
  },
  async adminSummary() {
    return MODE === 'mock' ? mockApi.adminSummary(_token) : realApi.adminSummary()
  },
  async adminUsers() {
    return MODE === 'mock' ? mockApi.adminUsers(_token) : realApi.adminUsers()
  },
  async banUser(userId, reason) {
    return MODE === 'mock' ? mockApi.banUser(_token, userId, reason) : realApi.banUser(userId, reason)
  },
  async unbanUser(userId) {
    return MODE === 'mock' ? mockApi.unbanUser(_token, userId) : realApi.unbanUser(userId)
  },
  async verifyUser(userId, verified) {
    return MODE === 'mock' ? mockApi.verifyUser(_token, userId, verified) : realApi.verifyUser(userId, verified)
  },
  async adminGetFeaturedRules() {
    return MODE === 'mock' ? mockApi.adminGetFeaturedRules(_token) : realApi.adminGetFeaturedRules()
  },
  async adminUpdateFeaturedRules(patch) {
    return MODE === 'mock' ? mockApi.adminUpdateFeaturedRules(_token, patch) : realApi.adminUpdateFeaturedRules(patch)
  }
}
