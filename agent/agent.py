#!/usr/bin/env python3
"""
NetScout Agent — run with: sudo python agent.py
Requires: nmap, speedtest-cli installed. macOS only for WiFi.
"""
import sys
from scanner.network import get_local_network_range, discover_devices
from scanner.wifi import scan_wifi
from scanner.ports import scan_ports
from scanner.vulns import scan_vulns
from scanner.dns import scan_dns
from scanner.speed import scan_speed
import db


def log(msg: str) -> None:
    print(f"[netscout] {msg}", flush=True)


def run() -> None:
    log("Starting NetScout scan...")

    try:
        network_range = get_local_network_range()
        log(f"Network range: {network_range}")
        session_id = db.create_session(network_range)
        log(f"Session ID: {session_id}")
    except Exception as e:
        log(f"Fatal: could not initialize scan session: {e}")
        return

    try:
            # 1. WiFi
        log("Scanning WiFi...")
        try:
            wifi = scan_wifi()
            db.insert_wifi(session_id, wifi)
            log(f"  Connected: {wifi['ssid']} ({wifi['security']}), signal {wifi['signal_strength']} dBm")
        except Exception as e:
            log(f"  WiFi scan failed: {e}")

        # 2. Device discovery
        log("Discovering devices on network...")
        try:
            devices = discover_devices(network_range)
            log(f"  Found {len(devices)} devices")
            for device in devices:
                db.upsert_device(session_id, device)
        except Exception as e:
            log(f"  Device discovery failed: {e}")
            devices = []

        # 3. Port + vuln scan per device
        for device in devices:
            ip = device["ip"]
            log(f"  Scanning {ip}...")
            try:
                port_data = scan_ports(ip)
                vuln_data = scan_vulns(ip)
                db.upsert_device(session_id, {
                    "ip": ip,
                    "open_ports": port_data["open_ports"],
                    "services": port_data["services"],
                    "os": port_data["os"],
                    "vulnerabilities": vuln_data,
                })
                log(f"    {len(port_data['open_ports'])} open ports, {len(vuln_data)} vulnerabilities")
            except Exception as e:
                log(f"    Scan failed for {ip}: {e}")

        # 4. DNS
        log("Testing DNS...")
        try:
            dns = scan_dns()
            db.insert_dns(session_id, dns)
            log(f"  Resolver: {dns['resolver_ip']}, {dns['response_time_ms']}ms")
        except Exception as e:
            log(f"  DNS scan failed: {e}")

        # 5. Speed test
        log("Running speed test (this takes ~30s)...")
        try:
            speed = scan_speed()
            db.insert_speed(session_id, speed)
            log(f"  Down: {speed['download_mbps']} Mbps, Up: {speed['upload_mbps']} Mbps, Ping: {speed['ping_ms']}ms")
        except Exception as e:
            log(f"  Speed test failed: {e}")

        db.update_session_status(session_id, "complete")
        log(f"Scan complete. Session: {session_id}")
        print(f"\nView results at: https://netscout-olive.vercel.app/session/{session_id}")
    except Exception as e:
        log(f"Fatal scan error: {e}")
        db.update_session_status(session_id, "error")


if __name__ == "__main__":
    if sys.platform != "darwin":
        print("Warning: WiFi scanning only supported on macOS. Other scans will still run.")
    run()
