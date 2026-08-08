import speedtest


def scan_speed() -> dict:
    st = speedtest.Speedtest()
    server = st.get_best_server()
    download_bps = st.download()
    upload_bps = st.upload()
    return {
        "download_mbps": round(download_bps / 1_000_000, 2),
        "upload_mbps": round(upload_bps / 1_000_000, 2),
        "ping_ms": st.results.ping,
        "server_name": server.get("sponsor", "unknown"),
        "server_host": server.get("host", "unknown"),
    }
