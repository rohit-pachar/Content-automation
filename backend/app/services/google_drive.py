from __future__ import annotations

import asyncio
import io
import os
import uuid

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

from app.config import settings


def _download_sync(file_id: str, access_token: str) -> str:
    """Synchronous helper that downloads a Google Drive file to disk.

    Returns the local file path.
    """
    creds = Credentials(token=access_token)
    service = build("drive", "v3", credentials=creds, cache_discovery=False)

    # Fetch file metadata to get the original filename / extension
    meta = service.files().get(fileId=file_id, fields="name").execute()
    original_name = meta.get("name", "video.mp4")
    ext = os.path.splitext(original_name)[1] or ".mp4"

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    unique_name = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    request = service.files().get_media(fileId=file_id)
    with open(dest_path, "wb") as fh:
        downloader = MediaIoBaseDownload(fh, request)
        done = False
        while not done:
            _, done = downloader.next_chunk()

    return dest_path


async def download_drive_file(file_id: str, access_token: str) -> str:
    """Download a file from Google Drive using the provided access token.

    Wraps the synchronous google-api-python-client call in asyncio.to_thread().
    Returns the local file path.
    """
    return await asyncio.to_thread(_download_sync, file_id, access_token)
