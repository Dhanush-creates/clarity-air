"""AQI: live, history, stations."""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Query
from database import get_supabase
from services.waqi_service import fetch_aqi_for_city

router = APIRouter(prefix="/aqi", tags=["aqi"])


@router.get("/live")
def live(city: str = Query(..., description="City name e.g. Chennai")):
    """Current AQI for city from WAQI API."""
    slug = city.lower().replace(" ", "-")
    reading = fetch_aqi_for_city(slug)
    if not reading:
        return {"error": "No data for this city", "city": city}
    return reading


@router.get("/history")
def history(
    city: str = Query(..., description="City name"),
    days: int = Query(7, ge=1, le=90),
):
    """Historical AQI readings for city."""
    sb = get_supabase()
    since = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    r = (
        sb.table("aqi_readings")
        .select("aqi, pm25, pm10, no2, o3, co, so2, recorded_at")
        .eq("city_name", city)
        .gte("recorded_at", since)
        .order("recorded_at", desc=False)
        .execute()
    )
    data = getattr(r, "data", None) or []
    return {"city": city, "days": days, "readings": data}


@router.get("/stations")
def stations(city: str = Query(..., description="City name")):
    """Stations/cities we track; filtered by city if provided. Returns list of stations."""
    sb = get_supabase()
    r = sb.table("cities").select("name, waqi_slug, country_code").execute()
    all_cities = getattr(r, "data", None) or []
    if city:
        city_lower = city.lower()
        all_cities = [c for c in all_cities if city_lower in (c.get("name") or "").lower()]
    return {"city": city or "all", "stations": all_cities}
