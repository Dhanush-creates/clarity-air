"""Auth: register, login, logout, me."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from auth_utils import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterBody(BaseModel):
    email: str
    password: str
    full_name: str | None = None


class LoginBody(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


@router.post("/register", response_model=TokenResponse)
def register(body: RegisterBody):
    from database import get_supabase
    sb = get_supabase()
    existing = sb.table("users").select("id").eq("email", body.email).execute()
    if getattr(existing, "data", None) and len(existing.data) > 0:
        raise HTTPException(status_code=400, detail="Email already registered")
    row = {
        "email": body.email,
        "password_hash": hash_password(body.password),
        "full_name": body.full_name,
    }
    r = sb.table("users").insert(row).select("id, email").single().execute()
    data = getattr(r, "data", None)
    if not data:
        raise HTTPException(status_code=500, detail="Registration failed")
    token = create_access_token(data={"sub": str(data["id"])})
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(body: LoginBody):
    from database import get_supabase
    sb = get_supabase()
    r = sb.table("users").select("id, email, password_hash").eq("email", body.email).single().execute()
    data = getattr(r, "data", None)
    if not data or not verify_password(body.password, data["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(data={"sub": str(data["id"])})
    return TokenResponse(access_token=token)


@router.post("/logout")
def logout():
    """Stateless JWT: client should discard token. Optional: blacklist in Redis."""
    return {"message": "Logged out"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    u = {k: v for k, v in user.items() if k != "password_hash"}
    return u
