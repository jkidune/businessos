import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)
  const { signIn, isAdmin }     = useAuthStore()
  const navigate                = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const result = await signIn(email, password)
    setLoading(false)
    if (result.error) { setError(result.error); return }
    navigate(isAdmin() ? '/dashboard' : '/pos')
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-yellow flex items-center justify-center">
            <span className="font-display text-xl font-black text-stone-900">B</span>
          </div>
          <span className="font-display text-2xl font-bold text-stone-900">BusinessOS</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm">
          <h1 className="font-display text-xl font-bold text-stone-900 mb-1">Welcome back</h1>
          <p className="text-sm text-stone-400 mb-6">Sign in to Rose Beauty Palace</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="rose@example.com" required
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={8}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-stone-900 hover:bg-stone-700 disabled:bg-stone-300 text-white font-bold py-3 rounded-xl text-sm transition-colors mt-2">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
        <p className="text-center text-xs text-stone-400 mt-6">BusinessOS · Powered by Barons Digital</p>
      </div>
    </div>
  )
}
