import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { ScanSession, Device, WiFiResult, SpeedResult, DnsResult } from '@/lib/types'

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a1a' },
  title: { fontSize: 20, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  subtitle: { fontSize: 10, color: '#666', marginBottom: 24 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', borderBottomWidth: 1, borderBottomColor: '#e5e5e5', paddingBottom: 4, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0' },
  label: { color: '#666', width: '35%' },
  value: { width: '65%' },
  vuln: { padding: 6, marginBottom: 4, backgroundColor: '#fff8f0', borderLeftWidth: 3, borderLeftColor: '#f97316' },
  vulnCritical: { borderLeftColor: '#ef4444', backgroundColor: '#fff0f0' },
  badge: { fontSize: 8, padding: '2 6', borderRadius: 3, color: 'white', backgroundColor: '#6b7280' },
})

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  )
}

export function ReportTemplate({
  session, devices, wifi, speed, dns,
}: {
  session: ScanSession
  devices: Device[]
  wifi: WiFiResult | null
  speed: SpeedResult | null
  dns: DnsResult | null
}) {
  const criticalCount = devices.flatMap((d) => d.vulnerabilities).filter((v) => v.severity === 'critical').length
  const highCount = devices.flatMap((d) => d.vulnerabilities).filter((v) => v.severity === 'high').length

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Network Penetration Test Report</Text>
        <Text style={styles.subtitle}>
          Generated {new Date().toLocaleString()} · Network: {session.network_range} · Agent: {session.agent_host}
        </Text>

        {/* Executive Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Executive Summary</Text>
          <Row label="Devices discovered" value={String(devices.length)} />
          <Row label="Critical vulnerabilities" value={String(criticalCount)} />
          <Row label="High vulnerabilities" value={String(highCount)} />
          <Row label="WiFi security" value={wifi?.security ?? 'N/A'} />
          <Row label="DNS leak detected" value={dns?.leak_detected ? 'YES — action required' : 'No'} />
        </View>

        {/* WiFi */}
        {wifi && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>WiFi Analysis</Text>
            <Row label="SSID" value={wifi.ssid} />
            <Row label="BSSID" value={wifi.bssid} />
            <Row label="Channel" value={String(wifi.channel)} />
            <Row label="Signal Strength" value={`${wifi.signal_strength} dBm`} />
            <Row label="Security Protocol" value={wifi.security} />
            <Row label="Nearby Networks" value={String(wifi.nearby_networks.length)} />
          </View>
        )}

        {/* Speed */}
        {speed && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Speed Test</Text>
            <Row label="Download" value={`${speed.download_mbps} Mbps`} />
            <Row label="Upload" value={`${speed.upload_mbps} Mbps`} />
            <Row label="Latency (ping)" value={`${speed.ping_ms} ms`} />
            <Row label="Test Server" value={`${speed.server_name} (${speed.server_host})`} />
          </View>
        )}

        {/* DNS */}
        {dns && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DNS Analysis</Text>
            <Row label="Resolver IP" value={dns.resolver_ip} />
            <Row label="Response Time" value={`${dns.response_time_ms} ms`} />
            <Row label="DNS Leak" value={dns.leak_detected ? 'DETECTED — action required' : 'None detected'} />
          </View>
        )}

        {/* Devices */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Device Inventory</Text>
          {devices.map((d) => (
            <View key={d.id} style={{ marginBottom: 8 }}>
              <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 10 }}>
                {d.ip} {d.hostname ? `— ${d.hostname}` : ''} {d.vendor ? `(${d.vendor})` : ''}
              </Text>
              <Text style={{ color: '#555', fontSize: 9 }}>
                OS: {d.os || 'unknown'} · Open ports: {d.open_ports.join(', ') || 'none'}
              </Text>
              {d.vulnerabilities.map((v, i) => (
                <View key={i} style={[styles.vuln, v.severity === 'critical' ? styles.vulnCritical : {}]}>
                  <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9 }}>
                    [{v.severity.toUpperCase()}] Port {v.port} — {v.script}
                  </Text>
                  {v.cve_ids.length > 0 && <Text style={{ fontSize: 8, color: '#666' }}>CVEs: {v.cve_ids.join(', ')}</Text>}
                  <Text style={{ fontSize: 8, color: '#444', marginTop: 2 }}>{v.description.slice(0, 200)}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </Page>
    </Document>
  )
}
