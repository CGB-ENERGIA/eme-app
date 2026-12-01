import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import { loginComPortal } from '../lib/portalAuth'

export type PortalRole = 'viewer' | 'editor' | 'admin'

interface AuthContextValue {
  session: Session | null
  loading: boolean
  /** null = não logado. Logado sem papel definido no portal = editor. */
  portalRole: PortalRole | null
  isAdmin: boolean
  login: (matricula: string, senha: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readRole(session: Session | null): PortalRole | null {
  if (!session) return null
  // O projeto Supabase é compartilhado com o Clientes: lê só o papel do EME
  const role = session.user.app_metadata?.portal_roles?.['eme-app']
  return role === 'viewer' || role === 'admin' ? role : 'editor'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setLoading(false))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  const login = useCallback((matricula: string, senha: string) => loginComPortal(matricula, senha), [])

  const logout = useCallback(async () => {
    await supabase?.auth.signOut()
    setSession(null)
  }, [])

  const value = useMemo(() => {
    const portalRole = readRole(session)
    return { session, loading, portalRole, isAdmin: portalRole === 'admin', login, logout }
  }, [session, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook exposto junto ao provider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
