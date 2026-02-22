"""Alerts CRUD: list, create, update, delete."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from auth_utils import get_current_user
from database import get_supabase

router = APIRouter(prefix="/alerts", tags=["alerts"])


class AlertCreate(BaseModel):
    city_name: str
    pollutant: str = "aqi"
    operator: str = "gt"
    threshold: float
    frequency_minutes: int = 60
    notify_email: bool = True
    notify_whatsapp: bool = False
    notify_browser: bool = True


class AlertUpdate(BaseModel):
    city_name: str | None = None
    pollutant: str | None = None
    operator: str | None = None
    threshold: float | None = None
    frequency_minutes: int | None = None
    notify_email: bool | None = None
    notify_whatsapp: bool | None = None
    notify_browser: bool | None = None
    is_active: bool | None = None


@router.get("")
def list_alerts(user: dict = Depends(get_current_user)):
    """Current user's alerts."""
    sb = get_supabase()
    r = sb.table("user_alerts").select("*").eq("user_id", user["id"]).order("created_at", desc=True).execute()
    return {"alerts": getattr(r, "data", None) or []}


@router.post("")
def create_alert(body: AlertCreate, user: dict = Depends(get_current_user)):
    """Create a new alert."""
    sb = get_supabase()
    row = {
        "user_id": user["id"],
        "city_name": body.city_name,
        "pollutant": body.pollutant,
        "operator": body.operator,
        "threshold": body.threshold,
        "frequency_minutes": body.frequency_minutes,
        "notify_email": body.notify_email,
        "notify_whatsapp": body.notify_whatsapp,
        "notify_browser": body.notify_browser,
    }
    r = sb.table("user_alerts").insert(row).select("*").single().execute()
    data = getattr(r, "data", None)
    if not data:
        raise HTTPException(status_code=500, detail="Failed to create alert")
    return data


@router.put("/{alert_id}")
def update_alert(alert_id: str, body: AlertUpdate, user: dict = Depends(get_current_user)):
    """Update alert; must own it."""
    sb = get_supabase()
    r = sb.table("user_alerts").select("id").eq("id", alert_id).eq("user_id", user["id"]).single().execute()
    if not getattr(r, "data", None):
        raise HTTPException(status_code=404, detail="Alert not found")
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        r2 = sb.table("user_alerts").select("*").eq("id", alert_id).single().execute()
        return getattr(r2, "data", {})
    sb.table("user_alerts").update(updates).eq("id", alert_id).eq("user_id", user["id"]).execute()
    r2 = sb.table("user_alerts").select("*").eq("id", alert_id).single().execute()
    return getattr(r2, "data", {})


@router.delete("/{alert_id}")
def delete_alert(alert_id: str, user: dict = Depends(get_current_user)):
    """Delete alert; must own it."""
    sb = get_supabase()
    r = sb.table("user_alerts").delete().eq("id", alert_id).eq("user_id", user["id"]).execute()
    return {"message": "Deleted"}
