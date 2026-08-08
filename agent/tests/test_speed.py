from unittest.mock import patch, MagicMock
from scanner.speed import scan_speed


def test_scan_speed_returns_required_keys():
    mock_st = MagicMock()
    mock_st.download.return_value = 94_371_840.0   # ~90 Mbps in bits/s * 8
    mock_st.upload.return_value = 47_185_920.0
    mock_st.results.ping = 12.5
    mock_st.get_best_server.return_value = {"sponsor": "Comcast", "host": "speedtest.comcast.net"}
    with patch("scanner.speed.speedtest.Speedtest", return_value=mock_st):
        result = scan_speed()
    assert "download_mbps" in result
    assert "upload_mbps" in result
    assert result["ping_ms"] == 12.5
    assert result["server_name"] == "Comcast"
    assert result["server_host"] == "speedtest.comcast.net"
