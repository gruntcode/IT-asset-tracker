import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type UserRole = 'admin' | 'technician'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  created_at: string
}

export interface Asset {
  id: string
  name: string
  description: string
  serial_number: string
  category: string
  status: 'available' | 'in_use' | 'maintenance' | 'retired'
  location: string
  image_url: string | null
  qr_code: string
  assigned_to: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface AssetImage {
  id: string
  asset_id: string
  image_url: string
  caption: string | null
  created_at: string
}
