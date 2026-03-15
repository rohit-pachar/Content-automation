from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Query
from fastapi.responses import RedirectResponse

from app.config import settings
from app.database import db
from app.services.instagram import exchange_code, get_oauth_url

router = APIRouter(prefix="/api/auth", tags=["auth"])

REDIRECT_URI = f"{settings.PUBLIC_BASE_URL}/api/auth/callback"


@router.get("/connect")
async def connect() -> dict:
    """Return the Instagram OAuth authorization URL."""
    auth_url = get_oauth_url(redirect_uri=REDIRECT_URI)
    return {"auth_url": auth_url}


@router.get("/callback")
async def callback(code: str = Query(...)):
    """Handle the Instagram OAuth callback.

    Exchanges the authorization code for tokens, saves or updates the account
    in MongoDB, and redirects the user to the frontend accounts page.
    """
    profile = await exchange_code(code=code, redirect_uri=REDIRECT_URI)

    await db.accounts.update_one(
        {"ig_user_id": profile["ig_user_id"]},
        {
            "$set": {
                "ig_user_id": profile["ig_user_id"],
                "ig_username": profile["ig_username"],
                "access_token": profile["access_token"],
                "profile_picture_url": profile["profile_picture_url"],
                "connected_at": datetime.now(timezone.utc),
            }
        },
        upsert=True,
    )

    return RedirectResponse(url=f"{settings.FRONTEND_URL}/accounts")
