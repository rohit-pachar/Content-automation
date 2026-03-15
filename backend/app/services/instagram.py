from __future__ import annotations

import asyncio
from urllib.parse import urlencode

import httpx

from app.config import settings

GRAPH_BASE = "https://graph.instagram.com/v21.0"
OAUTH_BASE = "https://api.instagram.com"


def get_oauth_url(redirect_uri: str) -> str:
    """Build the Instagram OAuth authorization URL."""
    params = {
        "client_id": settings.INSTAGRAM_APP_ID,
        "redirect_uri": redirect_uri,
        "scope": "instagram_basic,instagram_content_publish",
        "response_type": "code",
    }
    return f"{OAUTH_BASE}/oauth/authorize?{urlencode(params)}"


async def exchange_code(code: str, redirect_uri: str) -> dict:
    """Exchange an authorization code for tokens and fetch the user profile.

    Returns a dict with ig_user_id, ig_username, access_token, profile_picture_url.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        # Step 1 -- exchange code for short-lived token
        short_resp = await client.post(
            f"{OAUTH_BASE}/oauth/access_token",
            data={
                "client_id": settings.INSTAGRAM_APP_ID,
                "client_secret": settings.INSTAGRAM_APP_SECRET,
                "grant_type": "authorization_code",
                "redirect_uri": redirect_uri,
                "code": code,
            },
        )
        short_resp.raise_for_status()
        short_data = short_resp.json()
        short_token = short_data["access_token"]
        ig_user_id = str(short_data["user_id"])

        # Step 2 -- exchange for long-lived token
        long_resp = await client.get(
            f"{GRAPH_BASE}/access_token",
            params={
                "grant_type": "ig_exchange_token",
                "client_secret": settings.INSTAGRAM_APP_SECRET,
                "access_token": short_token,
            },
        )
        long_resp.raise_for_status()
        long_data = long_resp.json()
        long_token = long_data["access_token"]

        # Step 3 -- fetch user profile
        profile_resp = await client.get(
            f"{GRAPH_BASE}/me",
            params={
                "fields": "id,username,profile_picture_url",
                "access_token": long_token,
            },
        )
        profile_resp.raise_for_status()
        profile = profile_resp.json()

        return {
            "ig_user_id": ig_user_id,
            "ig_username": profile.get("username", ""),
            "access_token": long_token,
            "profile_picture_url": profile.get("profile_picture_url", ""),
        }


async def publish_reel(
    access_token: str,
    ig_user_id: str,
    video_url: str,
    caption: str,
) -> str:
    """Publish a Reel via the Instagram Graph API 2-step container flow.

    Returns the published media_id.
    """
    async with httpx.AsyncClient(timeout=60.0) as client:
        # Step 1 -- create media container
        create_resp = await client.post(
            f"{GRAPH_BASE}/{ig_user_id}/media",
            params={
                "media_type": "REELS",
                "video_url": video_url,
                "caption": caption,
                "access_token": access_token,
            },
        )
        create_resp.raise_for_status()
        container_id = create_resp.json()["id"]

        # Step 2 -- poll until container is FINISHED
        max_attempts = 30
        poll_interval = 5  # seconds
        for _ in range(max_attempts):
            status_resp = await client.get(
                f"{GRAPH_BASE}/{container_id}",
                params={
                    "fields": "status_code",
                    "access_token": access_token,
                },
            )
            status_resp.raise_for_status()
            status_code = status_resp.json().get("status_code")

            if status_code == "FINISHED":
                break
            if status_code == "ERROR":
                raise RuntimeError(
                    f"Instagram container {container_id} entered ERROR state"
                )

            await asyncio.sleep(poll_interval)
        else:
            raise TimeoutError(
                f"Instagram container {container_id} did not finish within "
                f"{max_attempts * poll_interval}s"
            )

        # Step 3 -- publish
        publish_resp = await client.post(
            f"{GRAPH_BASE}/{ig_user_id}/media_publish",
            params={
                "creation_id": container_id,
                "access_token": access_token,
            },
        )
        publish_resp.raise_for_status()
        return publish_resp.json()["id"]
