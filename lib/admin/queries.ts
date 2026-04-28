import 'server-only'
import { createAdminClient } from '@/utils/supabase/admin'

export async function getDbStats() {
  const supabase = createAdminClient()

  const [msgCountRes, convCountRes, userCountRes] = await Promise.all([
    supabase.from('messages').select('*', { count: 'exact', head: true }),
    supabase.from('conversations').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
  ])

  const [msgDataRes, convDataRes, userDataRes] = await Promise.all([
    supabase.from('messages').select('conversation_id, prompt_tokens, completion_tokens, serp_calls'),
    supabase.from('conversations').select('id, user_id'),
    supabase.from('users').select('id, email, full_name, monthly_search_count, is_premium'),
  ])

  const messageRows = msgDataRes.data ?? []
  const convRows = convDataRes.data ?? []
  const userRows = userDataRes.data ?? []

  const total_prompt_tokens = messageRows.reduce((s, r) => s + (r.prompt_tokens ?? 0), 0)
  const total_completion_tokens = messageRows.reduce((s, r) => s + (r.completion_tokens ?? 0), 0)
  const total_serp_calls = messageRows.reduce((s, r) => s + (r.serp_calls ?? 0), 0)

  // Build lookup maps for per-user aggregation
  const convsByUserId = new Map<string, string[]>()
  for (const c of convRows) {
    const arr = convsByUserId.get(c.user_id) ?? []
    arr.push(c.id)
    convsByUserId.set(c.user_id, arr)
  }

  const msgsByConvId = new Map<string, typeof messageRows>()
  for (const m of messageRows) {
    const arr = msgsByConvId.get(m.conversation_id) ?? []
    arr.push(m)
    msgsByConvId.set(m.conversation_id, arr)
  }

  const per_user = userRows.map(u => {
    const convIds = convsByUserId.get(u.id) ?? []
    const msgs = convIds.flatMap(id => msgsByConvId.get(id) ?? [])
    const total_tokens = msgs.reduce(
      (s, m) => s + (m.prompt_tokens ?? 0) + (m.completion_tokens ?? 0),
      0
    )
    return {
      user_id: u.id,
      email: u.email,
      full_name: u.full_name,
      monthly_search_count: u.monthly_search_count,
      is_premium: u.is_premium,
      conversation_count: convIds.length,
      message_count: msgs.length,
      total_tokens,
    }
  })

  return {
    total_messages: msgCountRes.count,
    total_conversations: convCountRes.count,
    total_users: userCountRes.count,
    total_prompt_tokens,
    total_completion_tokens,
    total_serp_calls,
    per_user,
  }
}

function toEpochSeconds(dateStr: string): number {
  return Math.floor(new Date(`${dateStr}T00:00:00Z`).getTime() / 1000)
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export async function getOpenAIUsage(startDate?: string, endDate?: string) {
  const now = new Date()
  const start = startDate ?? isoDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
  const end = endDate ?? isoDate(now)

  const url = new URL('https://api.openai.com/v1/organization/usage/completions')
  url.searchParams.set('start_time', String(toEpochSeconds(start)))
  url.searchParams.set('end_time', String(toEpochSeconds(end)))

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${process.env.OPENAI_ADMIN_KEY}` },
    cache: 'no-store',
  })
  return res.json()
}

export async function getSerpUsage() {
  const res = await fetch(
    `https://serpapi.com/account?api_key=${process.env.SERP_API_KEY}`,
    { cache: 'no-store' }
  )
  return res.json()
}
