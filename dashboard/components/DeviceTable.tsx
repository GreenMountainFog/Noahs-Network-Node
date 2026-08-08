'use client'
import { Device } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const SEVERITY_COLOR: Record<string, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
  info: 'bg-gray-400',
}

export function DeviceTable({ devices }: { devices: Device[] }) {
  if (devices.length === 0) return <p className="text-sm text-muted-foreground">No devices found yet.</p>
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>IP</TableHead>
          <TableHead>Hostname / Vendor</TableHead>
          <TableHead>OS</TableHead>
          <TableHead>Open Ports</TableHead>
          <TableHead>Vulnerabilities</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {devices.map((d) => (
          <TableRow key={d.id}>
            <TableCell className="font-mono text-sm">{d.ip}</TableCell>
            <TableCell>
              <p className="text-sm">{d.hostname || '—'}</p>
              <p className="text-xs text-muted-foreground">{d.vendor || d.mac || '—'}</p>
            </TableCell>
            <TableCell className="text-sm">{d.os || '—'}</TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {d.open_ports.slice(0, 6).map((p) => (
                  <Badge key={p} variant="outline" className="font-mono text-xs px-1.5">{p}</Badge>
                ))}
                {d.open_ports.length > 6 && (
                  <Badge variant="outline" className="text-xs">+{d.open_ports.length - 6}</Badge>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {d.vulnerabilities.map((v, i) => (
                  <span
                    key={i}
                    className={`inline-block w-2 h-2 rounded-full ${SEVERITY_COLOR[v.severity] ?? 'bg-gray-400'}`}
                    title={`${v.severity}: ${v.description.slice(0, 60)}`}
                  />
                ))}
                {d.vulnerabilities.length === 0 && <span className="text-xs text-muted-foreground">None found</span>}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
