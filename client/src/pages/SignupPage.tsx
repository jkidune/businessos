import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function SignupPage() {
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)
  const navigate                = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    })

    if (signUpError) { setError(signUpError.message); setLoading(false); return }

    setLoading(false)
    navigate(data.session?.user ? '/pos' : '/login')
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center">
            <span className="font-display text-xl font-black text-stone-900">B</span>
          </div>
          <span className="font-display text-2xl font-bold text-stone-900">BusinessOS</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm">
          <h1 className="font-display text-xl font-bold text-stone-900 mb-1">Create your account</h1>
          <p className="text-sm text-stone-400 mb-6">Rose Beauty Palace</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Rose Masonda" required
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400 transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="rose@example.com" required
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400 transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={8}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400 transition" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-stone-900 hover:bg-stone-700 disabled:bg-stone-300 text-white font-bold py-3 rounded-xl text-sm transition-colors mt-2">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-stone-400 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-stone-700 font-semibold hover:underline">Sign in</Link>
        </p>
        <p className="text-center text-xs text-stone-400 mt-3">BusinessOS · Powered by Barons Digital</p>
      </div>
    </div>
  )
}
