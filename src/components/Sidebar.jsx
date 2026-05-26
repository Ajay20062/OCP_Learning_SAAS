import React from 'react'
import { NavLink } from 'react-router-dom'
import { modules } from '../data/modules'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  const { user } = useAuth()

  return (
    <div>
      <div className="brand">
        <h2>OCP SaaS</h2>
        <p>Premium learning workspace</p>
      </div>

      <nav className="nav-group">
        <h2>App navigation</h2>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Dashboard
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Analytics
        </NavLink>
        <NavLink to="/notes" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          AI Notes
        </NavLink>
        <NavLink to="/ai" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          AI learning
        </NavLink>
        <NavLink to="/billing" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Billing
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Settings
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Profile
        </NavLink>
        {user?.role === 'admin' && (
          <>
            <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Admin panel
            </NavLink>
            <NavLink to="/admin/profile" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Admin profile
            </NavLink>
          </>
        )}
      </nav>

      <nav className="nav-group">
        <h2>Learning modules</h2>
        {modules.map((module) => (
          <NavLink
            key={module.id}
            to={`/module/${module.id}`}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {module.title}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
