import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
// The publishable key runs as the anon role. Database grants and RLS limit it to
// reading view counts, calling increment_view_count and inserting bookmark
// submissions (insert only, so submitted emails stay unreadable)
// (supabase/migrations/20261012120000_least_privilege_server_key.sql).
// The site has no service-role key: without this key, view counts and
// bookmark submissions are off. Keep it server-only anyway: no NEXT_PUBLIC_ prefix.
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

const publicClient = url && publishableKey ? createClient(url, publishableKey) : null

export default publicClient
