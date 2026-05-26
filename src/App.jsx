import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import Loading from './components/Loading.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ModulePage from './pages/ModulePage.jsx'
import Analytics from './pages/Analytics.jsx'
import Notes from './pages/Notes.jsx'
import AILearning from './pages/AILearning.jsx'
import Billing from './pages/Billing.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import AdminProfile from './pages/AdminProfile.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import Unauthorized from './pages/Unauthorized.jsx'
import Profile from './pages/Profile.jsx'
import CertificatePage from './pages/CertificatePage.jsx'
import Settings from './pages/Settings.jsx'

function ProtectedLayout() {
  const { user, authReady } = useAuth()

  if (!authReady) {
    return <Loading />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="app-shell">
      <aside className="dashboard-aside">
        <Sidebar />
      </aside>
      <main className="dashboard-body">
        <Header />
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="module/:id" element={<ModulePage />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="notes" element={<Notes />} />
          <Route path="ai" element={<AILearning />} />
          <Route path="billing" element={<Billing />} />
          <Route path="certificate/:id" element={<CertificatePage />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="admin" element={user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/unauthorized" replace />} />
          <Route path="admin/profile" element={user?.role === 'admin' ? <AdminProfile /> : <Navigate to="/unauthorized" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </AuthProvider>
  )
}
