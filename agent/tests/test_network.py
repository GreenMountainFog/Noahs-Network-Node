import re
from unittest.mock import patch, MagicMock
from scanner.network import get_local_network_range, discover_devices


def test_get_local_network_range_returns_cidr():
    result = get_local_network_range()
    assert re.match(r"^\d+\.\d+\.\d+\.\d+/\d+$", result), f"Expected CIDR, got: {result}"


def test_discover_devices_returns_list_of_dicts():
    mock_nm = MagicMock()
    mock_nm.all_hosts.return_value = ["192.168.1.1", "192.168.1.2"]
    mock_nm.__getitem__ = lambda self, host: MagicMock(
        hostname=lambda: "router.local",
        **{"get.return_value": {"addresses": {"ipv4": host, "mac": "AA:BB:CC:DD:EE:FF"}, "vendor": {"AA:BB:CC:DD:EE:FF": "Apple"}}}
    )
    with patch("scanner.network.nmap.PortScanner", return_value=mock_nm):
        mock_nm.scan = MagicMock()
        devices = discover_devices("192.168.1.0/24")
    assert isinstance(devices, list)
    for d in devices:
        assert "ip" in d
        assert "mac" in d
        assert "hostname" in d
