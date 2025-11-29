import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogIn, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await signIn(email, password)
    
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 scanlines">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <img 
            src="/cd_logoMain.jpg" 
            alt="Company Logo" 
            className="w-24 h-24 mx-auto mb-4 rounded-lg border-3 border-[var(--retro-primary)] shadow-[4px_4px_0px_#000]"
          />
          <h1 className="text-4xl glow-text tracking-wider">ASSET TRACKER</h1>
          <p className="text-[var(--retro-secondary)] text-lg mt-2">IT Asset Management</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="retro-card">
          <h2 className="text-2xl text-center mb-6 text-[var(--retro-accent)]">LOGIN</h2>
          
          {error && (
            <div className="bg-red-900/50 border-2 border-red-500 text-red-200 p-3 mb-4 text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-[var(--retro-secondary)] mb-2">EMAIL</label>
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
              <label className="block text-[var(--retro-secondary)] mb-2">PASSWORD</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="retro-input w-full pr-12"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--retro-primary)]"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="retro-btn w-full flex items-center justify-center gap-2 mt-6"
            >
              <LogIn size={20} />
              {loading ? 'LOGGING IN...' : 'LOGIN'}
            </button>
          </div>

          <p className="text-center mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-[var(--retro-accent)] hover:underline">
              REGISTER
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
