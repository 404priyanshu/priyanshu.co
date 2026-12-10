import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
// The publishable key runs as the anon role. Database grants and RLS limit it to
// reading view counts and calling increment_view_count
// (supabase/migrations/20261012120000_least_privilege_server_key.sql).
// There is no fallback to the service-role key: without this key, view counts
// are off. Keep it server-only anyway: no NEXT_PUBLIC_ prefix.
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

const publicClient = url && publishableKey ? createClient(url, publishableKey) : null

export default publicClient
