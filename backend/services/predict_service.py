"""Prophet-based AQI forecasting. Train on last 90 days, predict next 7 days."""
from datetime import datetime, timezone, timedelta
from typing import Any
import pandas as pd
from database import get_supabase

try:
    from prophet import Prophet
except ImportError:
    Prophet = None


def load_aqi_series(city_name: str, days: int = 90) -> pd.DataFrame:
    """Load last `days` of daily AQI for city. Returns df with ds, y."""
    sb = get_supabase()
    since = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    r = (
        sb.table("aqi_readings")
        .select("recorded_at, aqi")
        .eq("city_name", city_name)
        .gte("recorded_at", since)
        .order("recorded_at")
        .execute()
    )
    data = getattr(r, "data", None) or []
    if not data:
        return pd.DataFrame(columns=["ds", "y"])
    df = pd.DataFrame(data)
    df["recorded_at"] = pd.to_datetime(df["recorded_at"], utc=True)
    df["ds"] = df["recorded_at"].dt.tz_localize(None).dt.normalize()
    daily = df.groupby("ds", as_index=False)["aqi"].mean()
    daily = daily.rename(columns={"aqi": "y"})
    return daily[["ds", "y"]]


def train_and_predict(city_name: str, forecast_days: int = 7) -> list[dict[str, Any]]:
    """
    Train Prophet on last 90 days, predict next forecast_days.
    Returns list of {date, predicted_aqi, lower_bound, upper_bound}.
    """
    if Prophet is None:
        return []
    df = load_aqi_series(city_name, days=90)
    if len(df) < 14:
        return []
    df["ds"] = pd.to_datetime(df["ds"])
    m = Prophet(
        yearly_seasonality=True,
        weekly_seasonality=True,
        daily_seasonality=False,
        interval_width=0.8,
    )
    m.fit(df)
    future = m.make_future_dataframe(periods=forecast_days)
    forecast = m.predict(future)
    forecast = forecast.tail(forecast_days)
    trained_at = datetime.now(timezone.utc).isoformat()
    out = []
    for _, row in forecast.iterrows():
        out.append(
            {
                "date": row["ds"].strftime("%Y-%m-%d"),
                "predicted_aqi": round(float(row["yhat"]), 1),
                "lower_bound": round(float(row.get("yhat_lower", row["yhat"])), 1),
                "upper_bound": round(float(row.get("yhat_upper", row["yhat"])), 1),
                "model_trained_at": trained_at,
            }
        )
    return out


def save_predictions(city_name: str, predictions: list[dict]) -> None:
    """Upsert predictions into predictions table."""
    sb = get_supabase()
    for p in predictions:
        row = {
            "city_name": city_name,
            "forecast_date": p["date"],
            "predicted_aqi": p["predicted_aqi"],
            "lower_bound": p.get("lower_bound"),
            "upper_bound": p.get("upper_bound"),
            "model_trained_at": p["model_trained_at"],
        }
        sb.table("predictions").upsert(
            row, on_conflict="city_name,forecast_date"
        ).execute()


def get_cached_predictions(city_name: str, days: int = 7) -> list[dict]:
    """Return cached predictions for city for next `days` days."""
    sb = get_supabase()
    today = datetime.now(timezone.utc).date().isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=days)).date().isoformat()
    r = (
        sb.table("predictions")
        .select("*")
        .eq("city_name", city_name)
        .gte("forecast_date", today)
        .lte("forecast_date", end)
        .order("forecast_date")
        .execute()
    )
    data = getattr(r, "data", None) or []
    return [
        {
            "date": d["forecast_date"],
            "predicted_aqi": d["predicted_aqi"],
            "lower_bound": d.get("lower_bound"),
            "upper_bound": d.get("upper_bound"),
        }
        for d in data
    ]


def retrain_and_save_all_cities() -> int:
    """Retrain Prophet for each city in cities table and save. Returns count."""
    sb = get_supabase()
    r = sb.table("cities").select("name").execute()
    cities = getattr(r, "data", None) or []
    count = 0
    for c in cities:
        name = c.get("name")
        if not name:
            continue
        try:
            preds = train_and_predict(name, forecast_days=7)
            if preds:
                save_predictions(name, preds)
                count += 1
        except Exception:
            continue
    return count
