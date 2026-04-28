import { getSerpUsage } from '@/lib/admin/queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await getSerpUsage()
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('[admin/serp-usage] Failed to fetch SerpAPI usage:', err)
    return new Response(JSON.stringify({ error: 'Failed to fetch SerpAPI usage' }), { status: 500 })
  }
}
