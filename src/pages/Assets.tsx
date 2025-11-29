import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Asset } from '../lib/supabase'
import { Package, Search, Filter } from 'lucide-react'

export default function Assets() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchAssets()
  }, [])

  useEffect(() => {
    filterAssets()
  }, [search, statusFilter, assets])

  const fetchAssets = async () => {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setAssets(data || [])
    } catch (error) {
      console.error('Error fetching assets:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAssets = () => {
    let filtered = assets

    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (asset) =>
          asset.name.toLowerCase().includes(searchLower) ||
          asset.serial_number.toLowerCase().includes(searchLower) ||
          asset.category.toLowerCase().includes(searchLower)
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((asset) => asset.status === statusFilter)
    }

    setFilteredAssets(filtered)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-900/50 text-green-400 border-green-500'
      case 'in_use':
        return 'bg-yellow-900/50 text-yellow-400 border-yellow-500'
      case 'maintenance':
        return 'bg-red-900/50 text-red-400 border-red-500'
      case 'retired':
        return 'bg-gray-900/50 text-gray-400 border-gray-500'
      default:
        return 'bg-gray-900/50 text-gray-400 border-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[var(--retro-primary)] text-2xl animate-pulse">LOADING...</div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl text-[var(--retro-primary)] glow-text mb-4">INVENTORY</h2>

      {/* Search & Filter */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets..."
            className="retro-input w-full pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={20} className="text-[var(--retro-secondary)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="retro-input flex-1"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="in_use">In Use</option>
            <option value="maintenance">Maintenance</option>
            <option value="retired">Retired</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-gray-400 mb-3">
        Showing {filteredAssets.length} of {assets.length} assets
      </p>

      {/* Assets List */}
      {filteredAssets.length === 0 ? (
        <div className="retro-card text-center py-8">
          <Package size={48} className="mx-auto text-gray-500 mb-2" />
          <p className="text-gray-400">No assets found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAssets.map((asset) => (
            <Link
              key={asset.id}
              to={`/assets/${asset.id}`}
              className="retro-card flex items-center gap-3 p-3 hover:border-[var(--retro-accent)] transition-colors"
            >
              {asset.image_url ? (
                <img
                  src={asset.image_url}
                  alt={asset.name}
                  className="w-16 h-16 object-cover rounded border-2 border-[var(--retro-primary)]"
                />
              ) : (
                <div className="w-16 h-16 bg-[var(--retro-darker)] rounded border-2 border-[var(--retro-primary)] flex items-center justify-center">
                  <Package size={28} className="text-gray-500" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-lg text-[var(--retro-primary)] truncate">{asset.name}</p>
                <p className="text-sm text-gray-400">{asset.serial_number}</p>
                <p className="text-xs text-[var(--retro-secondary)]">{asset.category}</p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded border ${getStatusColor(asset.status)}`}
              >
                {asset.status.replace('_', ' ').toUpperCase()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
