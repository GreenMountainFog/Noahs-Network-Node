import { createServerClient } from '@/lib/supabase/server'
import { SessionList } from '@/components/SessionList'
import { ScanSession } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createServerClient()
  const { data: sessions } = await supabase
    .from('netscout_sessions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20)

  return (
    <main className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">NetScout</h1>
        <p className="text-muted-foreground mt-1">Network security scan results</p>
      </div>
      <SessionList sessions={(sessions ?? []) as ScanSession[]} />
    </main>
  )
}
