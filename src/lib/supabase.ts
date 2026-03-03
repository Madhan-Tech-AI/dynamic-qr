import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type QRCode = {
    id: string
    short_code: string
    target_url: string
    edit_token: string
    scan_count: number
    label: string | null
    created_at: string
    updated_at: string
    expires_at: string | null
}
