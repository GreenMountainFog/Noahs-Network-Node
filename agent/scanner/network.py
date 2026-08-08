import nmap
import netifaces
import ipaddress
import socket


def get_local_network_range() -> str:
    gateways = netifaces.gateways()
    default_iface = gateways["default"][netifaces.AF_INET][1]
    addrs = netifaces.ifaddresses(default_iface)
    ip = addrs[netifaces.AF_INET][0]["addr"]
    netmask = addrs[netifaces.AF_INET][0]["netmask"]
    network = ipaddress.IPv4Network(f"{ip}/{netmask}", strict=False)
    return str(network)


def discover_devices(network_range: str) -> list[dict]:
    nm = nmap.PortScanner()
    nm.scan(hosts=network_range, arguments="-sn --send-ip")
    devices = []
    for host in nm.all_hosts():
        info = nm[host]
        addresses = info.get("addresses", {})
        vendor_map = info.get("vendor", {})
        mac = addresses.get("mac", "")
        device = {
            "ip": addresses.get("ipv4", host),
            "mac": mac,
            "hostname": info.hostname() or _resolve_hostname(host),
            "vendor": vendor_map.get(mac, "Unknown"),
        }
        devices.append(device)
    return devices


def _resolve_hostname(ip: str) -> str:
    try:
        return socket.gethostbyaddr(ip)[0]
    except socket.herror:
        return ""
