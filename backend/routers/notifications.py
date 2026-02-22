"""Notifications: poll for browser notifications."""
from fastapi import APIRouter, Depends, Query
from auth_utils import get_current_user
from database import get_supabase

router = APIRouter(tags=["notifications"])


@router.get("/notifications")
def get_notifications(
    user: dict = Depends(get_current_user),
    unread_only: bool = Query(False),
    limit: int = Query(50, ge=1, le=100),
):
    """List notifications for current user (for frontend poll)."""
    sb = get_supabase()
    q = sb.table("notifications").select("*").eq("user_id", user["id"]).order("created_at", desc=True).limit(limit)
    if unread_only:
        q = q.is_("read_at", "null")
    r = q.execute()
    return {"notifications": getattr(r, "data", None) or []}


@router.post("/notifications/{notification_id}/read")
def mark_read(notification_id: str, user: dict = Depends(get_current_user)):
    """Mark one notification as read."""
    from datetime import datetime, timezone
    sb = get_supabase()
    sb.table("notifications").update({"read_at": datetime.now(timezone.utc).isoformat()}).eq("id", notification_id).eq("user_id", user["id"]).execute()
    return {"message": "Marked as read"}
