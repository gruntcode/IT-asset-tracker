import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase, type Asset } from '../lib/supabase'
import { Package, CheckCircle, Wrench, AlertTriangle, PlusCircle } from 'lucide-react'

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    inUse: 0,
    maintenance: 0
  })
  const [recentAssets, setRecentAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch all assets for stats
      const { data: assets, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      if (assets) {
        setStats({
          total: assets.length,
          available: assets.filter(a => a.status === 'available').length,
          inUse: assets.filter(a => a.status === 'in_use').length,
          maintenance: assets.filter(a => a.status === 'maintenance').length
        })
        setRecentAssets(assets.slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Assets', value: stats.total, icon: Package, color: 'var(--retro-primary)' },
    { label: 'Available', value: stats.available, icon: CheckCircle, color: 'var(--retro-accent)' },
    { label: 'In Use', value: stats.inUse, icon: AlertTriangle, color: 'var(--retro-secondary)' },
    { label: 'Maintenance', value: stats.maintenance, icon: Wrench, color: '#ff4757' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[var(--retro-primary)] text-2xl animate-pulse">LOADING...</div>
      </div>
    )
  }

  return (
    <div className="p-4">
      {/* Welcome */}
      <div className="mb-6">
        <h2 className="text-2xl text-[var(--retro-secondary)]">WELCOME BACK,</h2>
        <p className="text-3xl text-[var(--retro-primary)] glow-text">{profile?.full_name?.toUpperCase()}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="retro-card flex flex-col items-center justify-center py-4"
            style={{ borderColor: color }}
          >
            <Icon size={28} style={{ color }} />
            <span className="text-3xl mt-2" style={{ color }}>{value}</span>
            <span className="text-xs text-gray-400 mt-1">{label}</span>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h3 className="text-xl text-[var(--retro-accent)] mb-3">QUICK ACTIONS</h3>
        <div className="flex gap-3">
          <Link to="/add-asset" className="retro-btn flex-1 flex items-center justify-center gap-2">
            <PlusCircle size={20} />
            ADD ASSET
          </Link>
          <Link to="/scan" className="retro-btn retro-btn-secondary flex-1 flex items-center justify-center gap-2">
            <Package size={20} />
            SCAN QR
          </Link>
        </div>
      </div>

      {/* Recent Assets */}
      <div>
        <h3 className="text-xl text-[var(--retro-accent)] mb-3">RECENT ASSETS</h3>
        {recentAssets.length === 0 ? (
          <div className="retro-card text-center py-8">
            <Package size={48} className="mx-auto text-gray-500 mb-2" />
            <p className="text-gray-400">No assets yet</p>
            <Link to="/add-asset" className="text-[var(--retro-primary)] hover:underline">
              Add your first asset
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentAssets.map((asset) => (
              <Link
                key={asset.id}
                to={`/assets/${asset.id}`}
                className="retro-card flex items-center gap-3 p-3 hover:border-[var(--retro-accent)] transition-colors"
              >
                {asset.image_url ? (
                  <img
                    src={asset.image_url}
                    alt={asset.name}
                    className="w-12 h-12 object-cover rounded border-2 border-[var(--retro-primary)]"
                  />
                ) : (
                  <div className="w-12 h-12 bg-[var(--retro-darker)] rounded border-2 border-[var(--retro-primary)] flex items-center justify-center">
                    <Package size={24} className="text-gray-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--retro-primary)] truncate">{asset.name}</p>
                  <p className="text-xs text-gray-400">{asset.serial_number}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    asset.status === 'available'
                      ? 'bg-green-900/50 text-green-400'
                      : asset.status === 'in_use'
                      ? 'bg-yellow-900/50 text-yellow-400'
                      : 'bg-red-900/50 text-red-400'
                  }`}
                >
                  {asset.status.replace('_', ' ').toUpperCase()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
