'use client'
import { Progress } from '@/components/ui/progress'

export function ScanProgress({ status, deviceCount }: { status: string; deviceCount: number }) {
  if (status === 'complete') return null
  if (status === 'error') {
    return (
      <div className="mb-6 p-4 border border-destructive/50 rounded-lg bg-destructive/10">
        <p className="text-sm font-medium text-destructive">Scan failed</p>
        <p className="text-xs text-muted-foreground mt-1">
          The agent encountered a fatal error. Check agent logs for details.
        </p>
      </div>
    )
  }
  return (
    <div className="mb-6 p-4 border rounded-lg bg-muted/30">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">Scan in progress</span>
        <span className="text-xs text-muted-foreground animate-pulse">live</span>
      </div>
      <Progress value={deviceCount > 0 ? 60 : 20} className="h-1.5" />
      <p className="text-xs text-muted-foreground mt-1.5">
        {deviceCount > 0 ? `${deviceCount} devices found, scanning ports…` : 'Discovering devices…'}
      </p>
    </div>
  )
}
