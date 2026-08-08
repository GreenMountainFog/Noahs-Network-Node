import ipaddress
import re
import nmap


SEVERITY_MAP = {
    "CVSSv2 10": "critical", "CVSSv2 9": "critical",
    "CVSSv2 8": "high",  "CVSSv2 7": "high",
    "CVSSv2 6": "medium", "CVSSv2 5": "medium",
    "CVSSv2 4": "low",
}


def scan_vulns(ip: str) -> list[dict]:
    try:
        ipaddress.ip_address(ip)
    except ValueError:
        return []

    nm = nmap.PortScanner()
    nm.scan(ip, arguments="--script vuln -T4 --top-ports 100")
    if ip not in nm.all_hosts():
        return []

    vulns = []
    host = nm[ip]
    for proto in host.all_protocols():
        for port in host[proto].keys():
            port_info = host[proto][port]
            script_results = port_info.get("script", {})
            for script_name, output in script_results.items():
                if "CVE" in output or "VULNERABLE" in output:
                    # Extract CVE IDs from output
                    cves = re.findall(r"CVE-\d{4}-\d+", output)
                    severity = _guess_severity(output)
                    vulns.append({
                        "port": port,
                        "script": script_name,
                        "cve_ids": cves if cves else [],
                        "severity": severity,
                        "description": output[:300].strip(),
                    })
    return vulns


def _guess_severity(output: str) -> str:
    for key, severity in SEVERITY_MAP.items():
        if key in output:
            return severity
    if "VULNERABLE" in output.upper():
        return "medium"
    return "info"
