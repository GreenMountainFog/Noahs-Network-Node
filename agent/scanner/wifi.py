import json
import subprocess


def scan_wifi() -> dict:
    empty = {"ssid": "", "bssid": "", "channel": 0, "signal_strength": 0,
             "security": "unknown", "frequency": 0.0, "nearby_networks": []}
    try:
        result = subprocess.run(
            ["system_profiler", "SPAirPortDataType", "-json"],
            capture_output=True, text=True, timeout=15
        )
        if result.returncode != 0 or not result.stdout.strip():
            return empty
        data = json.loads(result.stdout)
        interfaces = (
            data.get("SPAirPortDataType", [{}])[0]
                .get("spairport_airport_interfaces", [])
        )
        if not interfaces:
            return empty

        # Use first active interface
        iface = interfaces[0]
        current = iface.get("spairport_network_information", {})
        if not current.get("_name"):
            return empty

        ssid = current.get("_name", "")
        bssid = current.get("spairport_network_bssid", "")
        channel_str = current.get("spairport_network_channel", "0")
        signal = int(current.get("spairport_network_signal_noise", "0 0").split()[0] or 0)
        security = current.get("spairport_security_mode_string", current.get("spairport_security_mode", "unknown"))
        freq = 5.0 if "5 GHz" in current.get("spairport_network_phymode", "") else 2.4

        try:
            channel = int(str(channel_str).split(",")[0])
        except (ValueError, AttributeError):
            channel = 0

        nearby = []
        for net in iface.get("spairport_network_information_other_local_wireless_channels", []):
            nearby.append({
                "ssid": net.get("_name", ""),
                "bssid": net.get("spairport_network_bssid", ""),
                "channel": int(str(net.get("spairport_network_channel", "0")).split(",")[0] or 0),
                "signal_strength": int(net.get("spairport_network_signal_noise", "0 0").split()[0] or 0),
                "security": net.get("spairport_security_mode_string", net.get("spairport_security_mode", "unknown")),
            })

        return {
            "ssid": ssid,
            "bssid": bssid,
            "channel": channel,
            "signal_strength": signal,
            "security": security,
            "frequency": freq,
            "nearby_networks": nearby,
        }
    except Exception:
        return empty
