import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Home, Package, PlusCircle, Users, LogOut, QrCode } from 'lucide-react'

export default function Layout() {
  const { profile, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Home' },
    { to: '/assets', icon: Package, label: 'Assets' },
    { to: '/add-asset', icon: PlusCircle, label: 'Add' },
    { to: '/scan', icon: QrCode, label: 'Scan' },
  ]

  if (isAdmin) {
    navItems.push({ to: '/users', icon: Users, label: 'Users' })
  }

  return (
    <div className="min-h-screen flex flex-col scanlines">
      {/* Header */}
      <header className="bg-[var(--retro-dark)] border-b-3 border-[var(--retro-primary)] p-3 flex items-center justify-between shadow-[0_4px_0px_#000]">
        <div className="flex items-center gap-3">
          <img 
            src="/cd_logoMain.jpg" 
            alt="Logo" 
            className="w-10 h-10 rounded border-2 border-[var(--retro-primary)]"
          />
          <div>
            <h1 className="text-xl text-[var(--retro-primary)] leading-none">ASSET TRACKER</h1>
            <p className="text-xs text-[var(--retro-secondary)]">{profile?.role?.toUpperCase()}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="text-[var(--retro-primary)] p-2 hover:bg-[var(--retro-primary)]/20 rounded transition-colors"
        >
          <LogOut size={24} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[var(--retro-dark)] border-t-3 border-[var(--retro-primary)] shadow-[0_-4px_0px_#000]">
        <div className="flex justify-around items-center py-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center p-2 transition-all ${
                  isActive
                    ? 'text-[var(--retro-primary)] scale-110'
                    : 'text-gray-400 hover:text-[var(--retro-secondary)]'
                }`
              }
            >
              <Icon size={24} />
              <span className="text-xs mt-1">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
