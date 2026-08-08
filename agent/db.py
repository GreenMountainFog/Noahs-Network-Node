from config import supabase
import socket


def create_session(network_range: str) -> str:
    agent_host = socket.gethostname()
    result = (
        supabase.table("netscout_sessions")
        .insert({"network_range": network_range, "agent_host": agent_host, "status": "running"})
        .execute()
    )
    return result.data[0]["id"]


def update_session_status(session_id: str, status: str) -> None:
    supabase.table("netscout_sessions").update({"status": status}).eq("id", session_id).execute()


def upsert_device(session_id: str, device: dict) -> None:
    existing = (
        supabase.table("netscout_devices")
        .select("id")
        .eq("session_id", session_id)
        .eq("ip", device["ip"])
        .execute()
    )
    if existing.data:
        supabase.table("netscout_devices").update(device).eq("id", existing.data[0]["id"]).execute()
    else:
        supabase.table("netscout_devices").insert({"session_id": session_id, **device}).execute()


def insert_wifi(session_id: str, wifi: dict) -> None:
    supabase.table("netscout_wifi").insert({"session_id": session_id, **wifi}).execute()


def insert_speed(session_id: str, speed: dict) -> None:
    supabase.table("netscout_speed").insert({"session_id": session_id, **speed}).execute()


def insert_dns(session_id: str, dns: dict) -> None:
    supabase.table("netscout_dns").insert({"session_id": session_id, **dns}).execute()
