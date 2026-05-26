import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAdminMetrics, fetchAdminUsers, updateUserRole } from '../services/api'
import AdminMetricsCard from '../components/AdminMetricsCard.jsx'
import AdminUserRow from '../components/AdminUserRow.jsx'

export default function AdminPanel() {
  const [metrics, setMetrics] = useState(null)
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchAdminMetrics(), fetchAdminUsers()])
      .then(([metricsData, usersData]) => {
        setMetrics(metricsData)
        setUsers(usersData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function setRole(userId, role) {
    try {
      const updated = await updateUserRole(userId, role)
      setUsers((previous) => previous.map((user) => (user._id === updated._id ? updated : user)))
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredUsers = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    if (!normalized) return users
    return users.filter((user) => {
      return [user.name, user.email, user.role, user.subscription?.plan].some((value) =>
        String(value || '').toLowerCase().includes(normalized)
      )
    })
  }, [search, users])

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>Admin control center</h2>
        <p style={{ color: 'var(--muted)' }}>
          Monitor user adoption, active subscriptions, and platform progress from one secure dashboard.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>Administrator</h3>
            <p style={{ color: 'var(--muted)', margin: 0 }}>Quick access to your admin profile and settings.</p>
          </div>
          <div>
            <Link to="/admin/profile" className="button button-primary">
              View Admin Profile
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="card">Loading admin data...</div>
      ) : (
        <>
          <div className="card-grid" style={{ marginBottom: 24 }}>
            <AdminMetricsCard title="Total users" value={metrics.totalUsers} />
            <AdminMetricsCard title="Active subscriptions" value={metrics.activeSubscriptions} />
            <AdminMetricsCard title="Average progress" value={`${metrics.averageProgress}%`} detail={`${metrics.totalProgressRecords} progress records`} />
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ marginTop: 0 }}>User directory</h3>
                <p style={{ color: 'var(--muted)' }}>Search by name, email, role, or plan.</p>
              </div>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users..."
                style={{ minWidth: 220, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.04)', color: '#fff' }}
              />
            </div>
          </div>

          <div className="card">
            {filteredUsers.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>No users match the current filter.</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {filteredUsers.map((user) => (
                  <AdminUserRow key={user._id} user={user} onRoleChange={setRole} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
