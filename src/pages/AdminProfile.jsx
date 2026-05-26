import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchAdminMetrics } from '../services/api'

export default function AdminProfile() {
  const { user } = useAuth()
  const [metrics, setMetrics] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadMetrics() {
      try {
        const data = await fetchAdminMetrics()
        setMetrics(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (user?.role === 'admin') {
      loadMetrics()
    } else {
      setLoading(false)
    }
  }, [user])

  if (user?.role !== 'admin') {
    return (
      <div className="page-card">
        <h1>Unauthorized</h1>
        <p>You must be an administrator to view this page.</p>
        <Link to="/dashboard" className="button button-secondary">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Admin profile</h1>
          <p>Manage your administrator account and review key platform metrics.</p>
        </div>
        <Link to="/admin" className="button button-secondary">
          Admin control center
        </Link>
      </div>

      <div className="card-grid">
        <div className="card">
          <h2>Account details</h2>
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Verified:</strong> {user?.verified ? 'Yes' : 'No'}</p>
        </div>

        <div className="card">
          <h2>Admin metrics</h2>
          {loading ? (
            <p>Loading metrics...</p>
          ) : error ? (
            <p className="alert">{error}</p>
          ) : metrics ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>Total users: {metrics.totalUsers}</li>
              <li>Active subscriptions: {metrics.activeSubscriptions}</li>
              <li>Average progress: {metrics.averageProgress}%</li>
            </ul>
          ) : (
            <p>No metrics available.</p>
          )}
        </div>
      </div>
    </div>
  )
}
