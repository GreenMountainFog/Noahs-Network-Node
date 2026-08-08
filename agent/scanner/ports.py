import ipaddress
import nmap


def scan_ports(ip: str) -> dict:
    try:
        ipaddress.ip_address(ip)
    except ValueError:
        return {"open_ports": [], "services": {}, "os": "unknown"}

    nm = nmap.PortScanner()
    nm.scan(ip, arguments="-sV -O -T4 --top-ports 1000")
    if ip not in nm.all_hosts():
        return {"open_ports": [], "services": {}, "os": "unknown"}

    host = nm[ip]
    open_ports = []
    services = {}

    for proto in host.all_protocols():
        for port in host[proto].keys():
            port_info = host[proto][port]
            if port_info["state"] == "open":
                open_ports.append(port)
                services[str(port)] = {
                    "name": port_info.get("name", ""),
                    "product": port_info.get("product", ""),
                    "version": port_info.get("version", ""),
                    "protocol": proto,
                }

    os_guess = "unknown"
    if "osmatch" in host and host["osmatch"]:
        os_guess = host["osmatch"][0]["name"]

    return {"open_ports": sorted(open_ports), "services": services, "os": os_guess}
