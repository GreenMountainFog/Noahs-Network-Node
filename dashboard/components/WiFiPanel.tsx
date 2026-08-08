import { WiFiResult } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function WiFiPanel({ wifi }: { wifi: WiFiResult | null }) {
  if (!wifi) return <p className="text-sm text-muted-foreground">WiFi data not yet available.</p>
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'SSID', value: wifi.ssid },
          { label: 'Security', value: wifi.security },
          { label: 'Channel', value: String(wifi.channel) },
          { label: 'Signal', value: `${wifi.signal_strength} dBm` },
        ].map(({ label, value }) => (
          <Card key={label} className="p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-medium text-sm mt-0.5 truncate">{value}</p>
          </Card>
        ))}
      </div>
      {wifi.nearby_networks.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2">Nearby Networks ({wifi.nearby_networks.length})</p>
          <div className="space-y-1">
            {wifi.nearby_networks.map((n, i) => (
              <div key={i} className="flex items-center justify-between text-sm py-1 border-b last:border-0">
                <span>{n.ssid}</span>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>ch {n.channel}</span>
                  <span>{n.signal_strength} dBm</span>
                  <Badge variant="outline" className="text-xs px-1">{n.security.split('(')[0]}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
