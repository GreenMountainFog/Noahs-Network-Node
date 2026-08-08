import { DnsResult } from '@/lib/types'
import { Badge } from '@/components/ui/badge'

export function DNSPanel({ dns }: { dns: DnsResult | null }) {
  if (!dns) return <p className="text-sm text-muted-foreground">DNS data not yet available.</p>
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 text-sm">
        <span>Resolver: <code className="bg-muted px-1 rounded">{dns.resolver_ip}</code></span>
        <span>Response: <strong>{dns.response_time_ms}ms</strong></span>
        <Badge variant={dns.leak_detected ? 'destructive' : 'secondary'}>
          {dns.leak_detected ? 'DNS Leak Detected' : 'No Leak Detected'}
        </Badge>
      </div>
      {Object.entries(dns.records).map(([type, values]) => (
        <div key={type}>
          <p className="text-xs font-medium text-muted-foreground mb-1">{type} Records</p>
          {values.map((v, i) => (
            <p key={i} className="font-mono text-xs">{v}</p>
          ))}
        </div>
      ))}
    </div>
  )
}
