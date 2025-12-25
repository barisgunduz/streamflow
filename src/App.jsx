import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './components/AuthProvider'
import AppShell from './components/AppShell'
import Landing from "./pages/Landing";
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import CalendarPage from './pages/CalendarPage'
import LivePage from './pages/LivePage'
import FollowingPage from './pages/FollowingPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import SearchPage from './pages/SearchPage'
import AdminPage from './pages/AdminPage'

function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <div className="page-center">Loading...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return children
}

function RequireAdmin({ children }) {
  const { me, isLoading } = useAuth()

  if (isLoading) return <div className="page-center">Loading...</div>
  if (!me) return <Navigate to="/login" replace />
  if (!me.isAdmin) return <Navigate to="/home" replace />

  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>

        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected layout */}
        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route path="home" element={<HomePage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="live" element={<LivePage />} />
          <Route path="following" element={<FollowingPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="u/:userId" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="search" element={<SearchPage />} />

          <Route
            path="admin"
            element={
              <RequireAdmin>
                <AdminPage />
              </RequireAdmin>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </AuthProvider>
  )
}
