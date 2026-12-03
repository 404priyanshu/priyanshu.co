import { createClient } from '@supabase/supabase-js'

import privateClient from '@/lib/supabase/private'

const url = process.env.SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY

// Prefer the least-privilege anon key for public view reads/increments when
// configured; fall back to the private client so existing deployments keep
// working until SUPABASE_ANON_KEY + RLS policies are added.
const publicClient = url && anonKey ? createClient(url, anonKey) : privateClient

export default publicClient
