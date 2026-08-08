export interface ScanSession {
  id: string
  created_at: string
  status: 'running' | 'complete' | 'error'
  network_range: string | null
  agent_host: string | null
}

export interface Device {
  id: string
  session_id: string
  created_at: string
  ip: string
  mac: string | null
  hostname: string | null
  vendor: string | null
  os: string | null
  open_ports: number[]
  services: Record<string, { name: string; product: string; version: string; protocol: string }>
  vulnerabilities: Array<{ port: number; script: string; cve_ids: string[]; severity: string; description: string }>
}

export interface WiFiResult {
  id: string
  session_id: string
  ssid: string
  bssid: string
  channel: number
  signal_strength: number
  security: string
  frequency: string
  nearby_networks: Array<{ ssid: string; bssid: string; channel: number; signal_strength: number; security: string }>
}

export interface SpeedResult {
  id: string
  session_id: string
  download_mbps: number
  upload_mbps: number
  ping_ms: number
  server_name: string
  server_host: string
}

export interface DnsResult {
  id: string
  session_id: string
  resolver_ip: string
  response_time_ms: number
  leak_detected: boolean
  leaked_isps: string[]
  records: Record<string, string[]>
}
