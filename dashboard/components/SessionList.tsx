'use client'
import { ScanSession } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive'> = {
  running: 'default',
  complete: 'secondary',
  error: 'destructive',
}

export function SessionList({ sessions }: { sessions: ScanSession[] }) {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-lg">No scans yet.</p>
        <p className="text-sm mt-1">Run <code className="bg-muted px-1 rounded">sudo python agent.py</code> on your network to start.</p>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      {sessions.map((s) => (
        <Link key={s.id} href={`/session/${s.id}`}>
          <Card className="p-4 hover:bg-muted/50 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-sm text-muted-foreground">{s.id.slice(0, 8)}</p>
                <p className="text-sm mt-0.5">{s.network_range ?? 'Unknown range'} · {s.agent_host}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleString()}
                </p>
                <Badge variant={STATUS_VARIANT[s.status] ?? 'default'}>{s.status}</Badge>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
