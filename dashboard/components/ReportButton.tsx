'use client'
import { useState } from 'react'
import { pdf } from '@react-pdf/renderer'
import { ReportTemplate } from '@/lib/pdf/ReportTemplate'
import { Button } from '@/components/ui/button'
import { ScanSession, Device, WiFiResult, SpeedResult, DnsResult } from '@/lib/types'
import { Download } from 'lucide-react'

export function ReportButton({
  session, devices, wifi, speed, dns,
}: {
  session: ScanSession
  devices: Device[]
  wifi: WiFiResult | null
  speed: SpeedResult | null
  dns: DnsResult | null
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDownload() {
    setLoading(true)
    setError(null)
    try {
      const blob = await pdf(
        <ReportTemplate session={session} devices={devices} wifi={wifi} speed={speed} dns={dns} />
      ).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `netscout-report-${session.id.slice(0, 8)}.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setError('Failed to generate report. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Button onClick={handleDownload} disabled={loading || session.status !== 'complete'} variant="outline">
        <Download className="w-4 h-4 mr-2" />
        {loading ? 'Generating…' : 'Download Report'}
      </Button>
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  )
}
