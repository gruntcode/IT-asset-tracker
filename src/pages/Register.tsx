import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../lib/supabase'
import { UserPlus, Eye, EyeOff } from 'lucide-react'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<UserRole>('technician')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const { error } = await signUp(email, password, fullName, role)
    
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess('Account created! Please check your email to verify your account.')
      setTimeout(() => navigate('/login'), 3000)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 scanlines">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-6">
          <img 
            src="/cd_logoMain.jpg" 
            alt="Company Logo" 
            className="w-20 h-20 mx-auto mb-3 rounded-lg border-3 border-[var(--retro-primary)] shadow-[4px_4px_0px_#000]"
          />
          <h1 className="text-3xl glow-text tracking-wider">ASSET TRACKER</h1>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="retro-card">
          <h2 className="text-2xl text-center mb-4 text-[var(--retro-accent)]">REGISTER</h2>
          
          {error && (
            <div className="bg-red-900/50 border-2 border-red-500 text-red-200 p-3 mb-4 text-center text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-900/50 border-2 border-green-500 text-green-200 p-3 mb-4 text-center text-sm">
              {success}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-[var(--retro-secondary)] mb-1 text-sm">FULL NAME</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="retro-input w-full"
                placeholder="Enter your name"
                required
              />
            </div>

            <div>
              <label className="block text-[var(--retro-secondary)] mb-1 text-sm">EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="retro-input w-full"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-[var(--retro-secondary)] mb-1 text-sm">ROLE</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="retro-input w-full"
              >
                <option value="technician">Technician</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--retro-secondary)] mb-1 text-sm">PASSWORD</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="retro-input w-full pr-12"
                  placeholder="Min 6 characters"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--retro-primary)]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[var(--retro-secondary)] mb-1 text-sm">CONFIRM PASSWORD</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="retro-input w-full"
                placeholder="Confirm password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="retro-btn retro-btn-accent w-full flex items-center justify-center gap-2 mt-4"
            >
              <UserPlus size={20} />
              {loading ? 'CREATING...' : 'CREATE ACCOUNT'}
            </button>
          </div>

          <p className="text-center mt-4 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-[var(--retro-accent)] hover:underline">
              LOGIN
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
