import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { toast } from 'sonner'

import { ROLES } from '#/constants/ROLES'
import type { Role } from '#/constants/ROLES'

const STORAGE_KEY = 'scaloo.session.v1'
const SESSION_EXPIRED_TOAST_ID = 'session-expired'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: Role
  notificationCount: number
}

interface AuthContextValue {
  user: SessionUser | null
  role: Role | null
  isAuthenticated: boolean
  isHydrated: boolean
  login: (user: SessionUser) => void
  logout: () => void
  expireSession: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const DEFAULT_DEV_USER: SessionUser = {
  id: 'dev-1',
  name: 'Scaloo Talent',
  email: 'talent@scaloo.test',
  role: ROLES.super_admin,
  notificationCount: 3,
}

type StoredSession =
  | { kind: 'user'; user: SessionUser }
  | { kind: 'signed_out' }
  | { kind: 'unset' }

function readSession(): StoredSession {
  if (typeof window === 'undefined') return { kind: 'unset' }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { kind: 'unset' }
    const parsed = JSON.parse(raw) as Partial<SessionUser> | { signedOut: true }
    if ('signedOut' in parsed) {
      return { kind: 'signed_out' }
    }
    if (!parsed.id || !parsed.role) return { kind: 'unset' }
    return { kind: 'user', user: parsed as SessionUser }
  } catch {
    return { kind: 'unset' }
  }
}

function writeUser(user: SessionUser) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

function writeSignedOut() {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ signedOut: true }))
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const stored = readSession()
    if (stored.kind === 'user') {
      setUser(stored.user)
    } else if (stored.kind === 'signed_out') {
      setUser(null)
    } else {
      // First visit: seed the dev convenience user so the app is
      // usable without a real backend. Explicit sign-out persists
      // via the 'signed_out' sentinel so this branch won't re-fire.
      setUser(DEFAULT_DEV_USER)
      writeUser(DEFAULT_DEV_USER)
    }
    setIsHydrated(true)
  }, [])

  const login = useCallback((next: SessionUser) => {
    setUser(next)
    writeUser(next)
    toast.dismiss(SESSION_EXPIRED_TOAST_ID)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    writeSignedOut()
    toast.dismiss(SESSION_EXPIRED_TOAST_ID)
  }, [])

  const expireSession = useCallback(() => {
    setUser(null)
    writeSignedOut()
    toast.error('Your session has expired. Please sign in again.', {
      id: SESSION_EXPIRED_TOAST_ID,
      duration: Infinity,
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      isHydrated,
      login,
      logout,
      expireSession,
    }),
    [user, isHydrated, login, logout, expireSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part.charAt(0).toUpperCase()).join('') || '?'
}
