# Noahs Network Node

A two-component network security scanning tool: a Python agent that runs on your local network and streams results to a hosted Next.js dashboard via Supabase Realtime.

## Architecture

```
[Python Agent]  →  [Supabase PostgreSQL + Realtime]  →  [Next.js Dashboard on Vercel]
  (your Mac)                (cloud DB)                    (netscout-olive.vercel.app)
```

The agent discovers devices, scans ports, checks WiFi, runs DNS tests and a speed test, then streams every result live to the dashboard. When the scan completes you can download a PDF penetration test report.

## Live Dashboard

**https://netscout-olive.vercel.app**

---

## Quick Start — Running a Scan

```bash
cd agent
sudo python3 agent.py
```

`sudo` is required for full nmap port/OS/vulnerability scanning. Without it, device discovery, WiFi, DNS, and speed test still work.

The agent prints a session URL when it starts. Open it in a browser to watch results stream in live.

---

## Project Structure

```
netscout/
├── agent/                  # Python local agent
│   ├── agent.py            # Main orchestrator — run this
│   ├── config.py           # Supabase client (reads .env)
│   ├── db.py               # Write helpers for all 5 tables
│   ├── requirements.txt    # Python dependencies
│   └── scanner/
│       ├── network.py      # ARP device discovery (nmap)
│       ├── wifi.py         # WiFi scan (macOS system_profiler)
│       ├── ports.py        # Port + service scan (nmap -sV)
│       ├── vulns.py        # Vulnerability scan (nmap --script vuln)
│       ├── dns.py          # DNS resolver test + record lookup
│       └── speed.py        # Speed test (speedtest-cli)
├── dashboard/              # Next.js 15 hosted UI
│   ├── app/
│   │   ├── page.tsx        # Session list (server component)
│   │   └── session/[id]/
│   │       └── page.tsx    # Live session page (client, Realtime)
│   ├── components/
│   │   ├── SessionList.tsx
│   │   ├── ScanProgress.tsx
│   │   ├── DeviceTable.tsx
│   │   ├── WiFiPanel.tsx
│   │   ├── SpeedPanel.tsx
│   │   ├── DNSPanel.tsx
│   │   └── ReportButton.tsx  # PDF download
│   └── lib/
│       ├── types.ts
│       ├── pdf/ReportTemplate.tsx
│       └── supabase/
│           ├── client.ts   # Browser client
│           └── server.ts   # Server client (async)
└── supabase-schema.sql     # Run once in Supabase SQL Editor
```

---

## Setup from Scratch

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Note your **Project URL** and **service_role** secret key (Settings → API Keys → Legacy → service_role)

### 2. Python Agent

```bash
cd agent
pip3 install -r requirements.txt
```

Create `agent/.env`:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=eyJ...your-service-role-key...
```

Also install system dependencies:
- **nmap**: `brew install nmap`
- **speedtest-cli**: included in requirements.txt

### 3. Dashboard (local dev)

```bash
cd dashboard
cp .env.local.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

### 4. Deploy Dashboard to Vercel

```bash
cd dashboard
npx vercel --prod
# Set env vars when prompted:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

---

## Environment Variables

### Agent (`agent/.env`) — never commit this file
| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | service_role JWT key (bypasses RLS) |

### Dashboard (`dashboard/.env.local`) — never commit this file
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon/public key (safe for browser) |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Agent | Python 3, python-nmap, speedtest-cli, dnspython, supabase-py |
| Database | Supabase PostgreSQL + Realtime |
| Dashboard | Next.js 15, React 19, Tailwind CSS, shadcn/ui |
| PDF | @react-pdf/renderer |
| Deployment | Vercel |

---

## Continuing Development

- **Add a new scanner**: create `agent/scanner/yourscanner.py`, call it in `agent.py`, write results via a new helper in `db.py`, add a table to `supabase-schema.sql`, add types to `dashboard/lib/types.ts`, and add a panel component.
- **Add auth to the dashboard**: Supabase Auth + RLS policies on all 5 tables. The agent must use the service key; the dashboard can use a user JWT.
- **Support Linux/Windows WiFi**: replace the `system_profiler` call in `scanner/wifi.py` with `iwconfig` (Linux) or `netsh wlan show` (Windows).
- **Schedule recurring scans**: wrap `agent.py` in a cron job or launchd plist.

---

## Current Supabase Project

- **Project ID**: `bkxpslczvszccszjnipd`
- **Dashboard**: https://netscout-olive.vercel.app
- **Region**: us-east-2
