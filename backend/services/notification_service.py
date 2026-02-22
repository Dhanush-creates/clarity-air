"""Send notifications: in-app (DB), email (SendGrid), WhatsApp (Twilio or CallMeBot)."""
from typing import Any
from config import get_settings
from database import get_supabase
import httpx

# Optional imports
try:
    from sendgrid import SendGridAPIClient
    from sendgrid.helpers.mail import Mail
except ImportError:
    SendGridAPIClient = None
    Mail = None

try:
    from twilio.rest import Client as TwilioClient
except ImportError:
    TwilioClient = None


def create_browser_notification(user_id: str, title: str, body: str = "", alert_id: str | None = None) -> None:
    """Insert into notifications table for frontend to poll."""
    sb = get_supabase()
    sb.table("notifications").insert(
        {
            "user_id": user_id,
            "title": title,
            "body": body,
            "alert_id": alert_id,
        }
    ).execute()


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Send via SendGrid. Returns True on success."""
    s = get_settings()
    if not s.sendgrid_key or Mail is None or SendGridAPIClient is None:
        return False
    try:
        message = Mail(
            from_email=s.sendgrid_from,
            to_emails=to_email,
            subject=subject,
            html_content=body,
        )
        sg = SendGridAPIClient(s.sendgrid_key)
        sg.send(message)
        return True
    except Exception:
        return False


def send_whatsapp(to_phone: str, message: str) -> bool:
    """Send via Twilio WhatsApp sandbox or CallMeBot. to_phone: E.164 or CallMeBot format."""
    s = get_settings()
    if s.twilio_sid and s.twilio_token and TwilioClient is not None:
        try:
            client = TwilioClient(s.twilio_sid, s.twilio_token)
            client.messages.create(
                body=message,
                from_=s.twilio_whatsapp_from,
                to=f"whatsapp:{to_phone}" if not to_phone.startswith("whatsapp:") else to_phone,
            )
            return True
        except Exception:
            pass
    if s.callmebot_api_key:
        try:
            # CallMeBot: https://www.callmebot.com/blog/free-api-whatsapp-messages/
            url = (
                "https://api.callmebot.com/whatsapp.php"
                f"?phone={to_phone}&text={message}&apikey={s.callmebot_api_key}"
            )
            with httpx.Client(timeout=10.0) as client:
                client.get(url)
            return True
        except Exception:
            pass
    return False


def get_user_contact(user_id: str) -> dict[str, str]:
    """Get email and phone for user."""
    sb = get_supabase()
    r = sb.table("users").select("email, phone").eq("id", user_id).single().execute()
    data = getattr(r, "data", None)
    if not data:
        return {"email": "", "phone": ""}
    return {"email": data.get("email") or "", "phone": data.get("phone") or ""}


def send_alert_notifications(
    user_id: str,
    alert: dict[str, Any],
    city_name: str,
    value: float,
    threshold: float,
) -> None:
    """Send alert via all enabled channels (browser, email, WhatsApp)."""
    title = f"AirPulse Alert: {city_name} AQI"
    body = f"Condition met: {city_name} {alert.get('pollutant', 'aqi')} = {value} (threshold {threshold})."
    if alert.get("notify_browser"):
        create_browser_notification(user_id, title, body, alert.get("id"))
    contact = get_user_contact(user_id)
    if alert.get("notify_email") and contact.get("email"):
        send_email(contact["email"], title, f"<p>{body}</p>")
    if alert.get("notify_whatsapp") and contact.get("phone"):
        send_whatsapp(contact["phone"], f"{title}\n{body}")
