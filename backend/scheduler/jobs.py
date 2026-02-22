"""APScheduler jobs: fetch WAQI every 30m, check alerts every 1h, retrain Prophet every 6h."""
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger


def job_fetch_waqi():
    """Every 30 minutes: fetch WAQI for all cities, save to Supabase."""
    try:
        from services.waqi_service import fetch_and_save_all_cities
        n = fetch_and_save_all_cities()
        print(f"[AirPulse] WAQI fetch: saved {n} readings")
    except Exception as e:
        print(f"[AirPulse] WAQI job error: {e}")


def job_check_alerts():
    """Every hour: check all active alerts, send notifications if triggered."""
    try:
        from services.alert_service import check_and_fire_alerts
        n = check_and_fire_alerts()
        print(f"[AirPulse] Alerts: fired {n}")
    except Exception as e:
        print(f"[AirPulse] Alerts job error: {e}")


def job_retrain_prophet():
    """Every 6 hours: retrain Prophet, save new predictions."""
    try:
        from services.predict_service import retrain_and_save_all_cities
        n = retrain_and_save_all_cities()
        print(f"[AirPulse] Prophet retrain: {n} cities updated")
    except Exception as e:
        print(f"[AirPulse] Prophet job error: {e}")


def start_scheduler():
    """Start background scheduler with all jobs."""
    scheduler = BackgroundScheduler()
    scheduler.add_job(job_fetch_waqi, IntervalTrigger(minutes=30), id="waqi")
    scheduler.add_job(job_check_alerts, IntervalTrigger(hours=1), id="alerts")
    scheduler.add_job(job_retrain_prophet, IntervalTrigger(hours=6), id="prophet")
    scheduler.start()
    return scheduler
