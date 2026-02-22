"""Supabase and Redis clients."""
from supabase import create_client, Client
import redis
from config import get_settings

_supabase: Client | None = None
_redis: redis.Redis | None = None


def get_supabase() -> Client:
    global _supabase
    if _supabase is None:
        s = get_settings()
        if not s.supabase_url or not s.supabase_key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_KEY must be set")
        _supabase = create_client(s.supabase_url, s.supabase_key)
    return _supabase


def get_redis() -> redis.Redis | None:
    global _redis
    if _redis is None and get_settings().redis_url:
        _redis = redis.from_url(get_settings().redis_url, decode_responses=True)
    return _redis
