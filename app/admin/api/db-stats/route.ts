import { getDbStats } from '@/lib/admin/queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const stats = await getDbStats()
    return new Response(JSON.stringify(stats), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('[admin/db-stats] Failed to fetch stats:', err)
    return new Response(JSON.stringify({ error: 'Failed to fetch stats' }), { status: 500 })
  }
}
