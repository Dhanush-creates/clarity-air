"""Fetch AQI data from WAQI API and persist to Supabase."""
import httpx
from datetime import datetime, timezone
from typing import Any
from config import get_settings
from database import get_supabase


WAQI_BASE = "https://api.waqi.info/feed"


def _parse_iaqi(data: dict) -> dict[str, float | None]:
    """Extract pollutant values from iaqi object."""
    iaqi = data.get("iaqi", {}) or {}
    out = {}
    for key in ["pm25", "pm10", "no2", "o3", "co", "so2"]:
        v = iaqi.get(key, {}).get("v")
        out[key] = float(v) if v is not None else None
    return out


def fetch_aqi_for_city(city_slug: str) -> dict[str, Any] | None:
    """Fetch current AQI for one city from WAQI. city_slug e.g. 'chennai'."""
    token = get_settings().waqi_token
    if not token:
        return None
    url = f"{WAQI_BASE}/{city_slug}/?token={token}"
    try:
        with httpx.Client(timeout=15.0) as client:
            r = client.get(url)
            r.raise_for_status()
            data = r.json()
    except Exception:
        return None
    if data.get("status") != "ok":
        return None
    d = data.get("data", {})
    aqi = d.get("aqi")
    if aqi is None:
        return None
    time_s = d.get("time", {}).get("s")
    recorded_at = datetime.now(timezone.utc)
    if time_s:
        try:
            recorded_at = datetime.fromisoformat(time_s.replace("Z", "+00:00"))
        except Exception:
            pass
    pollutants = _parse_iaqi(d)
    return {
        "city_name": city_slug.replace("-", " ").title(),
        "aqi": int(aqi),
        "pm25": pollutants.get("pm25"),
        "pm10": pollutants.get("pm10"),
        "no2": pollutants.get("no2"),
        "o3": pollutants.get("o3"),
        "co": pollutants.get("co"),
        "so2": pollutants.get("so2"),
        "recorded_at": recorded_at.isoformat(),
    }


def save_reading(reading: dict[str, Any]) -> None:
    """Insert one AQI reading into aqi_readings. Uses city_name for lookup."""
    sb = get_supabase()
    row = {
        "city_name": reading["city_name"],
        "aqi": reading["aqi"],
        "pm25": reading.get("pm25"),
        "pm10": reading.get("pm10"),
        "no2": reading.get("no2"),
        "o3": reading.get("o3"),
        "co": reading.get("co"),
        "so2": reading.get("so2"),
        "recorded_at": reading["recorded_at"],
    }
    sb.table("aqi_readings").insert(row).execute()


def get_all_tracked_cities() -> list[dict]:
    """Return list of cities from DB (name, waqi_slug)."""
    sb = get_supabase()
    r = sb.table("cities").select("name, waqi_slug").execute()
    return (r.data or []) if hasattr(r, "data") else []


def fetch_and_save_all_cities() -> int:
    """Fetch WAQI for every city in cities table and save. Returns count saved."""
    cities = get_all_tracked_cities()
    saved = 0
    for c in cities:
        slug = c.get("waqi_slug") or c.get("name", "").lower().replace(" ", "-")
        name = c.get("name", slug)
        reading = fetch_aqi_for_city(slug)
        if reading:
            reading["city_name"] = name
            save_reading(reading)
            saved += 1
    return saved
