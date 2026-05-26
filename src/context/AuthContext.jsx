import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { login as apiLogin, register as apiRegister, fetchProfile, logout as apiLogout } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    async function bootstrap() {
      const storedUser = localStorage.getItem('ocp_user')
      const storedToken = localStorage.getItem('ocp_token')

      if (storedUser && storedToken) {
        try {
          const profile = await fetchProfile()
          if (profile?.user) {
            setUser(profile.user)
            localStorage.setItem('ocp_user', JSON.stringify(profile.user))
          } else {
            setUser(JSON.parse(storedUser))
          }
        } catch {
          localStorage.removeItem('ocp_token')
          localStorage.removeItem('ocp_user')
          setUser(null)
        }
      }

      setAuthReady(true)
    }

    bootstrap()
  }, [])

  const login = async (email, password) => {
    const data = await apiLogin(email, password)
    localStorage.setItem('ocp_token', data.token)
    localStorage.setItem('ocp_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    const data = await apiRegister(name, email, password)
    localStorage.setItem('ocp_token', data.token)
    localStorage.setItem('ocp_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const logout = async () => {
    try {
      await apiLogout()
    } catch {
      // ignore errors while trying to clear session on the server
    }
    localStorage.removeItem('ocp_token')
    localStorage.removeItem('ocp_user')
    setUser(null)
  }

  const value = useMemo(() => ({ user, authReady, login, register, logout }), [user, authReady])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
