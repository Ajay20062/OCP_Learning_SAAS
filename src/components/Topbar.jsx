import React from 'react'
import { useAuth } from '../context/AuthContext'

export default function Topbar({ title }) {
  const { user, logout } = useAuth()
  return (
    <div className="topbar">
      <div>
        <h1 className="topbar-title">{title}</h1>
        <p style={{ color: '#94a3b8', margin: 0 }}>Welcome back, {user?.name || 'Learner'}</p>
      </div>
      <button className="btn btn-outline" onClick={logout}>Sign out</button>
    </div>
  )
}
