import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, LogIn } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { session, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect')?.startsWith('/') ? params.get('redirect')! : '/formularios'

  const [matricula, setMatricula] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (session) return <Navigate to={redirect} replace />

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!matricula.trim() || !senha) { setErro('Informe matrícula e senha.'); return }
    if (!navigator.onLine) { setErro('Sem conexão. O login precisa de internet.'); return }
    setEnviando(true)
    setErro(null)
    try {
      await login(matricula, senha)
      navigate(redirect, { replace: true })
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Falha no login.')
    } finally {
      setEnviando(false)
    }
  }

  const inputStyle = { background: '#141820', border: '1px solid rgba(255,255,255,0.1)', color: '#f0f0f8' }

  return (
    <div className="min-h-svh w-full bg-[#0d0f16] flex items-center justify-center px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl p-6 space-y-4"
        style={{ background: '#0f0b0e', border: '1px solid rgba(192,1,74,0.25)' }}>
        <div className="flex items-center gap-3">
          <img src="/logo-cgb.png" alt="CGB" style={{ width: 32, height: 32, objectFit: 'contain' }} />
          <div>
            <h1 className="font-black text-lg" style={{ color: '#f0f0f8' }}>Entrar no EME</h1>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>Use a matrícula e a senha do portal</p>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>Matrícula</span>
          <input value={matricula} onChange={(e) => setMatricula(e.target.value)} inputMode="numeric" autoComplete="username"
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={inputStyle} />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>Senha</span>
          <input value={senha} onChange={(e) => setSenha(e.target.value)} type="password" autoComplete="current-password"
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={inputStyle} />
        </label>

        {erro && <p className="text-xs font-semibold" style={{ color: '#f87171' }}>{erro}</p>}

        <button type="submit" disabled={enviando}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #7B0029, #C0014A)' }}>
          {enviando ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
