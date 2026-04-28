import { getDbStats, getOpenAIUsage, getSerpUsage } from '@/lib/admin/queries'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const [dbResult, openaiResult, serpResult] = await Promise.allSettled([
    getDbStats(),
    getOpenAIUsage(),
    getSerpUsage(),
  ])

  const dbStats = dbResult.status === 'fulfilled' ? dbResult.value : { error: String((dbResult as PromiseRejectedResult).reason) }
  const openaiUsage = openaiResult.status === 'fulfilled' ? openaiResult.value : { error: String((openaiResult as PromiseRejectedResult).reason) }
  const serpUsage = serpResult.status === 'fulfilled' ? serpResult.value : { error: String((serpResult as PromiseRejectedResult).reason) }

  return (
    <main style={{ padding: '2rem', fontFamily: 'monospace' }}>
      <h1>StyleAI — Admin Dashboard</h1>

      <section>
        <h2>DB Stats</h2>
        <pre>{JSON.stringify(dbStats, null, 2)}</pre>
      </section>

      <section>
        <h2>OpenAI Usage (last 30 days)</h2>
        <pre>{JSON.stringify(openaiUsage, null, 2)}</pre>
      </section>

      <section>
        <h2>SerpAPI Account Usage</h2>
        <pre>{JSON.stringify(serpUsage, null, 2)}</pre>
      </section>
    </main>
  )
}
