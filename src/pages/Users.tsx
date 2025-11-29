import { useEffect, useState } from 'react'
import { supabase, type Profile } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Users as UsersIcon, Shield, Wrench, Trash2 } from 'lucide-react'

export default function Users() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard')
      return
    }
    fetchUsers()
  }, [isAdmin, navigate])

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId: string, newRole: 'admin' | 'technician') => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error
      
      setUsers(users.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      ))
    } catch (error) {
      console.error('Error updating user role:', error)
      alert('Failed to update user role')
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
      setUsers(users.filter(u => u.id !== userId))
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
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
      <h2 className="text-2xl text-[var(--retro-primary)] glow-text mb-4">USER MANAGEMENT</h2>

      <p className="text-sm text-gray-400 mb-4">
        {users.length} registered user{users.length !== 1 ? 's' : ''}
      </p>

      {users.length === 0 ? (
        <div className="retro-card text-center py-8">
          <UsersIcon size={48} className="mx-auto text-gray-500 mb-2" />
          <p className="text-gray-400">No users found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="retro-card flex items-center gap-3 p-3"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                user.role === 'admin' 
                  ? 'bg-[var(--retro-primary)]/20 border-2 border-[var(--retro-primary)]' 
                  : 'bg-[var(--retro-accent)]/20 border-2 border-[var(--retro-accent)]'
              }`}>
                {user.role === 'admin' ? (
                  <Shield size={24} className="text-[var(--retro-primary)]" />
                ) : (
                  <Wrench size={24} className="text-[var(--retro-accent)]" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-[var(--retro-primary)] truncate">{user.full_name}</p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
                <p className="text-xs text-[var(--retro-secondary)]">
                  {user.role.toUpperCase()}
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <select
                  value={user.role}
                  onChange={(e) => updateUserRole(user.id, e.target.value as 'admin' | 'technician')}
                  className="retro-input text-xs py-1 px-2"
                >
                  <option value="technician">Technician</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  onClick={() => deleteUser(user.id)}
                  className="text-red-400 hover:text-red-300 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
