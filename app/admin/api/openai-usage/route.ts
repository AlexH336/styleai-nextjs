import { type NextRequest } from 'next/server'
import { getOpenAIUsage } from '@/lib/admin/queries'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const startDate = request.nextUrl.searchParams.get('start_date') ?? undefined
  const endDate = request.nextUrl.searchParams.get('end_date') ?? undefined

  try {
    const data = await getOpenAIUsage(startDate, endDate)
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('[admin/openai-usage] Failed to fetch OpenAI usage:', err)
    return new Response(JSON.stringify({ error: 'Failed to fetch OpenAI usage' }), { status: 500 })
  }
}
