from __future__ import annotations

import os
import uuid

import aiofiles
from fastapi import UploadFile

from app.config import settings


async def save_upload(file: UploadFile) -> str:
    """Save an uploaded file to UPLOAD_DIR with a UUID prefix.

    Returns the relative path from the project root (e.g. "uploads/<uuid>_<filename>").
    """
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    ext = os.path.splitext(file.filename or "video.mp4")[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    relative_path = os.path.join(settings.UPLOAD_DIR, unique_name)

    async with aiofiles.open(relative_path, "wb") as out:
        while chunk := await file.read(1024 * 1024):  # 1 MB chunks
            await out.write(chunk)

    return relative_path


def delete_file(file_path: str) -> None:
    """Delete a file from disk if it exists."""
    if file_path and os.path.isfile(file_path):
        os.remove(file_path)
