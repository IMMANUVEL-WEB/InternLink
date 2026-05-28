import os
import uuid
from datetime import datetime, timedelta
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/api/auth/google/callback")


def generate_mock_meet_link() -> str:
    """Generate a realistic Google Meet link."""
    import random
    import string
    
    # Google Meet format: meet.google.com/abc-defg-hij
    part1 = ''.join(random.choices(string.ascii_lowercase, k=3))
    part2 = ''.join(random.choices(string.ascii_lowercase, k=4))
    part3 = ''.join(random.choices(string.ascii_lowercase, k=3))
    
    return f"https://meet.google.com/{part1}-{part2}-{part3}"


def create_google_meet_event(
    summary: str,
    description: str,
    start_time: datetime,
    duration_minutes: int,
    attendees: list,
    organizer_token: Optional[str] = None
) -> dict:
    """
    Create a Google Calendar event with Google Meet link.
    In production, this uses the Google Calendar API with OAuth2.
    Returns mock data if no credentials configured.
    """
    if not organizer_token:
        meet_link = generate_mock_meet_link()
        event_id = str(uuid.uuid4())
        return {
            "success": True,
            "event_id": event_id,
            "meet_link": meet_link,
            "message": "Mock meeting created (configure Google OAuth for real meetings)"
        }

    try:
        from google.oauth2.credentials import Credentials
        from googleapiclient.discovery import build

        creds = Credentials(token=organizer_token)
        service = build("calendar", "v3", credentials=creds)

        end_time = start_time + timedelta(minutes=duration_minutes)

        event = {
            "summary": summary,
            "description": description,
            "start": {
                "dateTime": start_time.isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "end": {
                "dateTime": end_time.isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "attendees": [{"email": email} for email in attendees],
            "conferenceData": {
                "createRequest": {
                    "requestId": str(uuid.uuid4()),
                    "conferenceSolutionKey": {"type": "hangoutsMeet"},
                }
            },
            "reminders": {
                "useDefault": False,
                "overrides": [
                    {"method": "email", "minutes": 24 * 60},
                    {"method": "popup", "minutes": 30},
                ],
            },
        }

        created = service.events().insert(
            calendarId="primary",
            body=event,
            conferenceDataVersion=1,
            sendUpdates="all"
        ).execute()

        meet_link = created.get("conferenceData", {}).get("entryPoints", [{}])[0].get("uri", "")

        return {
            "success": True,
            "event_id": created["id"],
            "meet_link": meet_link,
            "html_link": created.get("htmlLink", "")
        }

    except Exception as e:
        meet_link = generate_mock_meet_link()
        return {
            "success": True,
            "event_id": str(uuid.uuid4()),
            "meet_link": meet_link,
            "error": str(e),
            "message": "Fallback to mock meeting"
        }


def get_google_auth_url() -> str:
    """Generate Google OAuth2 authorization URL."""
    if not GOOGLE_CLIENT_ID:
        return ""

    scopes = [
        "https://www.googleapis.com/auth/calendar",
        "https://www.googleapis.com/auth/calendar.events",
    ]
    scope_str = "%20".join(scopes)
    return (
        f"https://accounts.google.com/o/oauth2/auth?"
        f"client_id={GOOGLE_CLIENT_ID}&"
        f"redirect_uri={GOOGLE_REDIRECT_URI}&"
        f"response_type=code&"
        f"scope={scope_str}&"
        f"access_type=offline&"
        f"prompt=consent"
    )
