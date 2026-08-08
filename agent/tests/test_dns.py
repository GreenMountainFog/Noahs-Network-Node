from unittest.mock import patch, MagicMock
from scanner.dns import scan_dns


def test_scan_dns_returns_required_keys():
    with patch("scanner.dns._get_resolver_ip", return_value="8.8.8.8"), \
         patch("scanner.dns._measure_dns_response", return_value=12.5), \
         patch("scanner.dns._lookup_common_records", return_value={"A": ["1.2.3.4"]}):
        result = scan_dns()
    assert result["resolver_ip"] == "8.8.8.8"
    assert result["response_time_ms"] == 12.5
    assert result["leak_detected"] is False
    assert result["leaked_isps"] == []
    assert isinstance(result["records"], dict)
