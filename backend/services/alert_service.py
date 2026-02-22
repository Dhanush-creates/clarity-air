"""Alert evaluation and history. Checks thresholds and triggers notifications."""
from datetime import datetime, timezone, timedelta
from typing import Any
from database import get_supabase
from services.waqi_service import fetch_aqi_for_city
from services.notification_service import send_alert_notifications


def _get_value_from_reading(reading: dict, pollutant: str) -> float | None:
    if pollutant == "aqi":
        return float(reading.get("aqi") or 0)
    return reading.get(pollutant)


def _condition_met(value: float, operator: str, threshold: float) -> bool:
    if operator == "gt":
        return value > threshold
    if operator == "gte":
        return value >= threshold
    if operator == "lt":
        return value < threshold
    if operator == "lte":
        return value <= threshold
    if operator == "eq":
        return value == threshold
    return False


def get_active_alerts() -> list[dict]:
    """All user_alerts where is_active=true."""
    sb = get_supabase()
    r = sb.table("user_alerts").select("*").eq("is_active", True).execute()
    return (r.data or []) if hasattr(r, "data") else []


def last_alert_sent_within(alert_id: str, minutes: int) -> bool:
    """True if we sent this alert in the last `minutes`."""
    sb = get_supabase()
    since = (datetime.now(timezone.utc) - timedelta(minutes=minutes)).isoformat()
    r = (
        sb.table("alert_history")
        .select("id")
        .eq("alert_id", alert_id)
        .gte("sent_at", since)
        .limit(1)
        .execute()
    )
    data = getattr(r, "data", None) or []
    return len(data) > 0


def record_alert_sent(
    alert_id: str,
    user_id: str,
    city_name: str,
    value: float,
    threshold: float,
    channel: str,
) -> None:
    """Insert one row into alert_history."""
    sb = get_supabase()
    sb.table("alert_history").insert(
        {
            "alert_id": alert_id,
            "user_id": user_id,
            "city_name": city_name,
            "value": value,
            "threshold": threshold,
            "channel": channel,
        }
    ).execute()


def check_and_fire_alerts() -> int:
    """
    For each active alert: get latest AQI for city, check condition.
    If met and not in frequency window, send notifications and record.
    Returns number of alerts fired.
    """
    alerts = get_active_alerts()
    fired = 0
    for alert in alerts:
        city_name = alert.get("city_name") or ""
        if not city_name:
            continue
        slug = city_name.lower().replace(" ", "-")
        reading = fetch_aqi_for_city(slug)
        if not reading:
            continue
        pollutant = alert.get("pollutant") or "aqi"
        operator = alert.get("operator") or "gt"
        threshold = float(alert.get("threshold") or 0)
        value = _get_value_from_reading(reading, pollutant)
        if value is None:
            continue
        if not _condition_met(value, operator, threshold):
            continue
        frequency = int(alert.get("frequency_minutes") or 60)
        if last_alert_sent_within(alert["id"], frequency):
            continue
        user_id = alert["user_id"]
        send_alert_notifications(
            user_id=user_id,
            alert=alert,
            city_name=city_name,
            value=value,
            threshold=threshold,
        )
        for ch in ["email", "whatsapp", "browser"]:
            if (ch == "email" and alert.get("notify_email")) or (
                ch == "whatsapp" and alert.get("notify_whatsapp")
            ) or (ch == "browser" and alert.get("notify_browser")):
                record_alert_sent(
                    alert["id"], user_id, city_name, value, threshold, ch
                )
        fired += 1
    return fired
