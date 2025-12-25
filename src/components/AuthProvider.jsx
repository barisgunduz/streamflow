import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sf_token') || '')
  const [me, setMe] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

      ; (async () => {
        try {
          if (!token) {
            if (!cancelled) {
              setMe(null)
              setIsLoading(false)   // ← 🔴 BU EKSİKTİ
            }
            return
          }

          api.setToken(token)
          const { user } = await api.getMe()
          if (!cancelled) setMe(user)
        } catch {
          if (!cancelled) {
            setToken('')
            setMe(null)
          }
        } finally {
          if (!cancelled) setIsLoading(false)
        }
      })()

    return () => { cancelled = true }
  }, [token])

  const value = useMemo(() => ({
    me,
    token,
    isLoading,
    isAuthenticated: !!me,   // ← 🔴 token yerine me
    async login({ email, password }) {
      const res = await api.login({ email, password })
      localStorage.setItem('sf_token', res.token)
      api.setToken(res.token)
      setToken(res.token)
      setMe(res.user)
      setIsLoading(false)
      return res
    },
    async register({ email, password, name }) {
      const res = await api.register({ email, password, name })
      localStorage.setItem('sf_token', res.token)
      api.setToken(res.token)
      setToken(res.token)
      setMe(res.user)
      setIsLoading(false)
      return res
    },
    logout() {
      localStorage.removeItem('sf_token')
      setToken('')
      setMe(null)
    },
    async refreshMe() {
      if (!token) return null
      api.setToken(token)
      const { user } = await api.getMe()
      setMe(user)
      return user
    }
  }), [me, token, isLoading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
