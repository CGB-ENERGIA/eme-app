import { createClient } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

// Valores públicos do portal corporativo (anon key não é segredo)
const PORTAL_URL = 'https://uqqxsasavgvahjaqhfjp.supabase.co'
const PORTAL_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxcXhzYXNhdmd2YWhqYXFoZmpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU4NjU1MjEsImV4cCI6MjEwMTQ0MTUyMX0.CB2jmcUIZPNhAarrt1N1OExMMtYbq_hTYmDjmUaG4-o'
const PORTAL_EMAIL_DOMAIN = 'portal.cgbenergia.internal'

/** Login com matrícula e senha do portal; a sessão final é do Supabase do EME. */
export async function loginComPortal(matricula: string, senha: string): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado')

  const portal = createClient(PORTAL_URL, PORTAL_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })

  const email = `${matricula.trim().toLowerCase()}@${PORTAL_EMAIL_DOMAIN}`
  const { data: signIn, error: signErr } = await portal.auth.signInWithPassword({ email, password: senha })
  if (signErr || !signIn.session) throw new Error('Matrícula ou senha incorretas.')

  try {
    const res = await fetch(`${PORTAL_URL}/functions/v1/sso-generate-link`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${signIn.session.access_token}`,
        apikey: PORTAL_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ app: 'eme-app' }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || !body.token_hash) throw new Error(body.error || 'Acesso ao EME negado.')

    const { error: otpErr } = await supabase.auth.verifyOtp({ token_hash: body.token_hash, type: 'magiclink' })
    if (otpErr) throw new Error('Não foi possível iniciar a sessão no EME.')
  } finally {
    await portal.auth.signOut().catch(() => {})
  }
}
