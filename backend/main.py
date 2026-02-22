"""
AirPulse - FastAPI backend for air quality monitoring.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, aqi, alerts, predict, users, notifications
from scheduler.jobs import start_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Start scheduler on startup."""
    sched = start_scheduler()
    yield
    sched.shutdown(wait=False)


app = FastAPI(
    title="AirPulse API",
    description="Air quality monitoring: AQI, alerts, predictions, notifications",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(aqi.router)
app.include_router(alerts.router)
app.include_router(predict.router)
app.include_router(users.router)
app.include_router(notifications.router)


@app.get("/")
def root():
    return {"app": "AirPulse", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
