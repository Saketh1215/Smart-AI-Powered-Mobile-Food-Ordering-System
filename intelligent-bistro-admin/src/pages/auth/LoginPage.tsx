import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Utensils, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const isLoading = useAuthStore((state) => state.isLoading)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (error) {
      toast.error((error as Error).message || 'Invalid credentials')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-[var(--accent-gold)] via-[#8B5E1A] to-[#6B4A15] p-8 flex-col relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 25px 25px, rgba(255,255,255,0.2) 2px, transparent 0)', backgroundSize: '50px 50px' }} />
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-8">
            <Utensils className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">Intelligent Bistro</h1>
          <p className="text-white/80 text-lg mb-2">Admin Portal</p>
          <p className="text-white/60 text-sm max-w-xs">Manage your restaurant with intelligence</p>
        </div>
        <div className="relative z-10 text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-white/10 text-white/60 text-sm font-medium backdrop-blur-sm">v1.0.0</span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-[var(--bg-primary)]">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Welcome Back</h2>
            <p className="text-[var(--text-secondary)]">Sign in to your admin dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bistro.com"
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--bg-border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--text-muted)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-12 pl-12 pr-12 rounded-xl bg-[var(--bg-surface)] border border-[var(--bg-border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--accent-gold)]">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full h-12 text-base">
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-[var(--bg-border)]">
            <div className="flex items-center justify-center gap-2 text-[var(--text-muted)]">
              <Shield className="h-4 w-4" />
              <span className="text-xs">Secure Admin Access • Protected by 256-bit encryption</span>
            </div>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 rounded-xl bg-[var(--accent-gold)]/10 border border-[var(--accent-gold)]/20">
            <p className="text-sm font-semibold text-[var(--accent-gold)] mb-2">Demo Credentials</p>
            <p className="text-sm text-[var(--text-secondary)]">Email: admin@bistro.com</p>
            <p className="text-sm text-[var(--text-secondary)]">Password: admin123</p>
          </div>
        </div>
      </div>
    </div>
  )
}