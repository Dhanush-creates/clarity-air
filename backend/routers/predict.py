"""Predict: AQI forecast from Prophet (cached or compute)."""
from fastapi import APIRouter, Query
from services.predict_service import get_cached_predictions, train_and_predict, save_predictions

router = APIRouter(prefix="/predict", tags=["predict"])


@router.get("")
def predict(
    city: str = Query(..., description="City name e.g. Chennai"),
    days: int = Query(7, ge=1, le=14),
):
    """Forecast AQI for next `days`. Uses cache; if missing, trains and returns."""
    city_name = city.strip()
    cached = get_cached_predictions(city_name, days=days)
    if cached:
        return {"city": city_name, "days": days, "predictions": cached}
    preds = train_and_predict(city_name, forecast_days=days)
    if preds:
        save_predictions(city_name, preds)
        out = [{"date": p["date"], "predicted_aqi": p["predicted_aqi"], "lower_bound": p.get("lower_bound"), "upper_bound": p.get("upper_bound")} for p in preds]
        return {"city": city_name, "days": days, "predictions": out}
    return {"city": city_name, "days": days, "predictions": []}
