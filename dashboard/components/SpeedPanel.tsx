import { SpeedResult } from '@/lib/types'
import { Card } from '@/components/ui/card'

export function SpeedPanel({ speed }: { speed: SpeedResult | null }) {
  if (!speed) return <p className="text-sm text-muted-foreground">Speed test not yet run.</p>
  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: 'Download', value: `${speed.download_mbps}`, unit: 'Mbps' },
        { label: 'Upload', value: `${speed.upload_mbps}`, unit: 'Mbps' },
        { label: 'Ping', value: `${speed.ping_ms}`, unit: 'ms' },
      ].map(({ label, value, unit }) => (
        <Card key={label} className="p-4 text-center">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          <p className="text-xs text-muted-foreground">{unit}</p>
        </Card>
      ))}
      <p className="col-span-3 text-xs text-muted-foreground">via {speed.server_name} ({speed.server_host})</p>
    </div>
  )
}
