import json
import pytest
from unittest.mock import patch, MagicMock
from scanner.wifi import scan_wifi


SAMPLE_OUTPUT = {
    "SPAirPortDataType": [
        {
            "spairport_airport_interfaces": [
                {
                    "_name": "en0",
                    "spairport_network_information": {
                        "_name": "MyNetwork",
                        "spairport_network_bssid": "aa:bb:cc:dd:ee:ff",
                        "spairport_network_channel": "6",
                        "spairport_network_signal_noise": "-55 -95",
                        "spairport_security_mode_string": "WPA3 Personal",
                        "spairport_network_phymode": "802.11ac 5 GHz",
                    },
                    "spairport_network_information_other_local_wireless_channels": [
                        {
                            "_name": "Neighbor",
                            "spairport_network_bssid": "11:22:33:44:55:66",
                            "spairport_network_channel": "11",
                            "spairport_network_signal_noise": "-70 -95",
                            "spairport_security_mode_string": "WPA2 Personal",
                        }
                    ],
                }
            ]
        }
    ]
}


def make_result(stdout, returncode=0):
    m = MagicMock()
    m.returncode = returncode
    m.stdout = stdout
    return m


@patch("scanner.wifi.subprocess.run")
def test_scan_wifi_returns_connected_network(mock_run):
    mock_run.return_value = make_result(json.dumps(SAMPLE_OUTPUT))
    result = scan_wifi()
    assert result["ssid"] == "MyNetwork"
    assert result["bssid"] == "aa:bb:cc:dd:ee:ff"
    assert result["channel"] == 6
    assert result["signal_strength"] == -55
    assert result["security"] == "WPA3 Personal"
    assert result["frequency"] == 5.0


@patch("scanner.wifi.subprocess.run")
def test_scan_wifi_returns_nearby_networks(mock_run):
    mock_run.return_value = make_result(json.dumps(SAMPLE_OUTPUT))
    result = scan_wifi()
    assert len(result["nearby_networks"]) == 1
    assert result["nearby_networks"][0]["ssid"] == "Neighbor"


@patch("scanner.wifi.subprocess.run")
def test_scan_wifi_empty_on_nonzero_returncode(mock_run):
    mock_run.return_value = make_result("", returncode=1)
    result = scan_wifi()
    assert result["ssid"] == ""
    assert result["nearby_networks"] == []


@patch("scanner.wifi.subprocess.run")
def test_scan_wifi_empty_on_no_interfaces(mock_run):
    mock_run.return_value = make_result(json.dumps({"SPAirPortDataType": [{}]}))
    result = scan_wifi()
    assert result["ssid"] == ""


@patch("scanner.wifi.subprocess.run")
def test_scan_wifi_empty_on_subprocess_exception(mock_run):
    mock_run.side_effect = Exception("timeout")
    result = scan_wifi()
    assert result["ssid"] == ""
    assert result["nearby_networks"] == []
