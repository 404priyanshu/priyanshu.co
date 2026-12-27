import { NextResponse } from 'next/server'

import supabase from '@/lib/supabase/public'

export const dynamic = 'force-dynamic'

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,120}$/i

export async function GET(request) {
  const slug = request.nextUrl.searchParams.get('slug')
  if (slug && !SLUG_PATTERN.test(slug)) {
    return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
  }

  try {
    if (!supabase) {
      if (process.env.NODE_ENV !== 'development') {
        return NextResponse.json({ error: 'View tracking is unavailable' }, { status: 503 })
      }

      // Read public counts locally without credentials or recording development visits.
      const url = new URL('https://priyanshu.co/api/views')
      if (slug) url.searchParams.set('slug', slug)
      const response = await fetch(url, { next: { revalidate: 30 }, signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error(`Public views API returned ${response.status}`)
      return NextResponse.json(await response.json())
    }

    const query = supabase.from('views').select('slug, count')
    if (slug) query.eq('slug', slug)

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' }
    })
  } catch (error) {
    console.error('Unable to fetch view counts:', error.message)
    return NextResponse.json({ error: 'Unable to fetch view counts' }, { status: 503 })
  }
}
