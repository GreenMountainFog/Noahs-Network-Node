'use client'
import { use, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ScanSession, Device, WiFiResult, SpeedResult, DnsResult } from '@/lib/types'
import { ScanProgress } from '@/components/ScanProgress'
import { DeviceTable } from '@/components/DeviceTable'
import { WiFiPanel } from '@/components/WiFiPanel'
import { SpeedPanel } from '@/components/SpeedPanel'
import { DNSPanel } from '@/components/DNSPanel'
import { Card } from '@/components/ui/card'
import { ReportButton } from '@/components/ReportButton'

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const supabase = createClient()
  const [session, setSession] = useState<ScanSession | null>(null)
  const [devices, setDevices] = useState<Device[]>([])
  const [wifi, setWifi] = useState<WiFiResult | null>(null)
  const [speed, setSpeed] = useState<SpeedResult | null>(null)
  const [dns, setDns] = useState<DnsResult | null>(null)

  useEffect(() => {
    async function load() {
      const [{ data: s }, { data: d }, { data: w }, { data: sp }, { data: dn }] = await Promise.all([
        supabase.from('netscout_sessions').select('*').eq('id', id).single(),
        supabase.from('netscout_devices').select('*').eq('session_id', id),
        supabase.from('netscout_wifi').select('*').eq('session_id', id).maybeSingle(),
        supabase.from('netscout_speed').select('*').eq('session_id', id).maybeSingle(),
        supabase.from('netscout_dns').select('*').eq('session_id', id).maybeSingle(),
      ])
      setSession(s)
      setDevices(d ?? [])
      setWifi(w)
      setSpeed(sp)
      setDns(dn)
    }
    load()

    const channel = supabase
      .channel(`session-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'netscout_sessions', filter: `id=eq.${id}` },
        (payload) => setSession(payload.new as ScanSession),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'netscout_devices', filter: `session_id=eq.${id}` },
        () =>
          supabase
            .from('netscout_devices')
            .select('*')
            .eq('session_id', id)
            .then(({ data }) => setDevices(data ?? [])),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'netscout_wifi', filter: `session_id=eq.${id}` },
        (payload) => setWifi(payload.new as WiFiResult),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'netscout_speed', filter: `session_id=eq.${id}` },
        (payload) => setSpeed(payload.new as SpeedResult),
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'netscout_dns', filter: `session_id=eq.${id}` },
        (payload) => setDns(payload.new as DnsResult),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  return (
    <main className="max-w-5xl mx-auto py-10 px-4 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Scan: {session?.network_range ?? id.slice(0, 8)}</h1>
        <p className="text-sm text-muted-foreground">
          {session?.agent_host} · {session ? new Date(session.created_at).toLocaleString() : ''}
        </p>
        {session && (
          <div className="mt-3">
            <ReportButton session={session} devices={devices} wifi={wifi} speed={speed} dns={dns} />
          </div>
        )}
      </div>

      <ScanProgress status={session?.status ?? 'running'} deviceCount={devices.length} />

      <section>
        <h2 className="text-base font-medium mb-3">WiFi Analysis</h2>
        <Card className="p-4">
          <WiFiPanel wifi={wifi} />
        </Card>
      </section>

      <section>
        <h2 className="text-base font-medium mb-3">Devices ({devices.length})</h2>
        <Card className="p-4">
          <DeviceTable devices={devices} />
        </Card>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section>
          <h2 className="text-base font-medium mb-3">Speed Test</h2>
          <Card className="p-4">
            <SpeedPanel speed={speed} />
          </Card>
        </section>
        <section>
          <h2 className="text-base font-medium mb-3">DNS</h2>
          <Card className="p-4">
            <DNSPanel dns={dns} />
          </Card>
        </section>
      </div>
    </main>
  )
}
