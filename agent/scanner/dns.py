import subprocess
import time
import socket
import re
import urllib.request
import json


def _get_resolver_ip() -> str:
    try:
        result = subprocess.run(["scutil", "--dns"], capture_output=True, text=True)
        match = re.search(r"nameserver\[0\]\s*:\s*([\d.]+)", result.stdout)
        if match:
            return match.group(1)
    except Exception:
        pass
    return "unknown"


def _measure_dns_response(domain: str = "google.com") -> float:
    start = time.perf_counter()
    try:
        socket.gethostbyname(domain)
    except socket.gaierror:
        pass
    return round((time.perf_counter() - start) * 1000, 2)


def _check_dns_leak() -> tuple[bool, list[str]]:
    VPN_KEYWORDS = {"vpn", "proxy", "tunnel", "tor", "mullvad", "nordvpn", "expressvpn"}
    try:
        with urllib.request.urlopen("https://ipleak.net/json/", timeout=5) as resp:
            data = json.loads(resp.read())
            isp = data.get("isp_name", "") or ""
            leaked = any(kw in isp.lower() for kw in VPN_KEYWORDS)
            return leaked, [isp] if isp else []
    except Exception:
        return False, []


def _lookup_common_records(domain: str = "google.com") -> dict:
    records: dict[str, list[str]] = {}
    for rtype in ["A", "MX", "TXT"]:
        try:
            result = subprocess.run(
                ["dig", "+short", rtype, domain],
                capture_output=True, text=True, timeout=5
            )
            records[rtype] = [line.strip() for line in result.stdout.strip().split("\n") if line.strip()]
        except Exception:
            records[rtype] = []
    return records


def scan_dns() -> dict:
    leak_detected, leaked_isps = _check_dns_leak()
    return {
        "resolver_ip": _get_resolver_ip(),
        "response_time_ms": _measure_dns_response(),
        "leak_detected": leak_detected,
        "leaked_isps": leaked_isps,
        "records": _lookup_common_records(),
    }
