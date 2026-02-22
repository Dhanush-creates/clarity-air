"""Users: profile and preferences."""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from auth_utils import get_current_user
from database import get_supabase

router = APIRouter(prefix="/users", tags=["users"])


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None


class PreferencesUpdate(BaseModel):
    notify_email_default: bool | None = None
    notify_whatsapp_default: bool | None = None


@router.get("/profile")
def get_profile(user: dict = Depends(get_current_user)):
    """Current user profile (no password)."""
    return {k: v for k, v in user.items() if k != "password_hash"}


@router.put("/profile")
def update_profile(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    """Update full_name, phone."""
    sb = get_supabase()
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        return {k: v for k, v in user.items() if k != "password_hash"}
    sb.table("users").update(updates).eq("id", user["id"]).execute()
    r = sb.table("users").select("*").eq("id", user["id"]).single().execute()
    data = getattr(r, "data", None) or user
    return {k: v for k, v in data.items() if k != "password_hash"}


@router.put("/preferences")
def update_preferences(body: PreferencesUpdate, user: dict = Depends(get_current_user)):
    """Update notification preferences. If no preferences table, extend users or no-op."""
    sb = get_supabase()
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        return {"message": "No updates"}
    # Assume we store on users or a user_preferences table; here we use users if columns exist
    sb.table("users").update(updates).eq("id", user["id"]).execute()
    return {"message": "Preferences updated"}
