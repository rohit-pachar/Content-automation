from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel

from app.config import settings
from app.database import db
from app.models.post import PostResponse, PostSource, PostStatus
from app.services.google_drive import download_drive_file
from app.services.instagram import publish_reel
from app.services.scheduler import cancel_post, schedule_post
from app.services.storage import delete_file, save_upload

router = APIRouter(prefix="/api/posts", tags=["posts"])


# ── Request body for the Google Drive import endpoint ─────────────────────
class DriveImportRequest(BaseModel):
    file_id: str
    access_token: str
    caption: str = ""
    account_ids: List[str]
    scheduled_at: Optional[datetime] = None


# ── Helpers ───────────────────────────────────────────────────────────────
async def _create_post_doc(
    video_path: str,
    source: PostSource,
    caption: str,
    account_ids: List[str],
    scheduled_at: Optional[datetime],
) -> dict:
    """Insert a post document and optionally schedule it.  Returns the raw doc."""
    now = datetime.now(timezone.utc)
    status = PostStatus.pending

    if scheduled_at is not None:
        status = PostStatus.scheduled

    doc = {
        "caption": caption,
        "video_path": video_path,
        "source": source.value,
        "status": status.value,
        "account_ids": account_ids,
        "scheduled_at": scheduled_at,
        "published_at": None,
        "error_message": None,
        "created_at": now,
    }

    result = await db.posts.insert_one(doc)
    doc["_id"] = result.inserted_id

    if scheduled_at is not None:
        schedule_post(str(result.inserted_id), scheduled_at)

    return doc


# ── Routes ────────────────────────────────────────────────────────────────
@router.post("/upload", response_model=PostResponse)
async def upload_post(
    file: UploadFile = File(...),
    caption: str = Form(""),
    account_ids: str = Form(...),
    scheduled_at: Optional[str] = Form(None),
):
    """Upload a video file, create a post, and optionally schedule it."""
    video_path = await save_upload(file)

    ids = [aid.strip() for aid in account_ids.split(",") if aid.strip()]
    dt_scheduled: Optional[datetime] = None
    if scheduled_at:
        dt_scheduled = datetime.fromisoformat(scheduled_at)

    doc = await _create_post_doc(
        video_path=video_path,
        source=PostSource.local_upload,
        caption=caption,
        account_ids=ids,
        scheduled_at=dt_scheduled,
    )
    return doc


@router.post("/drive", response_model=PostResponse)
async def drive_import(body: DriveImportRequest):
    """Import a video from Google Drive, create a post, and optionally schedule it."""
    video_path = await download_drive_file(
        file_id=body.file_id,
        access_token=body.access_token,
    )

    doc = await _create_post_doc(
        video_path=video_path,
        source=PostSource.google_drive,
        caption=body.caption,
        account_ids=body.account_ids,
        scheduled_at=body.scheduled_at,
    )
    return doc


@router.post("/{post_id}/publish", response_model=PostResponse)
async def publish_post(post_id: str):
    """Immediately publish a post to all its linked accounts."""
    post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")

    await db.posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": {"status": PostStatus.publishing.value}},
    )

    video_url = f"{settings.PUBLIC_BASE_URL}/{post['video_path']}"
    errors: List[str] = []

    for account_id in post.get("account_ids", []):
        account = await db.accounts.find_one({"_id": ObjectId(account_id)})
        if account is None:
            errors.append(f"Account {account_id} not found")
            continue

        try:
            await publish_reel(
                access_token=account["access_token"],
                ig_user_id=account["ig_user_id"],
                video_url=video_url,
                caption=post.get("caption", ""),
            )
        except Exception as exc:
            errors.append(f"Account {account_id}: {exc}")

    if errors:
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$set": {
                    "status": PostStatus.failed.value,
                    "error_message": "; ".join(errors),
                }
            },
        )
    else:
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$set": {
                    "status": PostStatus.published.value,
                    "published_at": datetime.now(timezone.utc),
                }
            },
        )

    updated = await db.posts.find_one({"_id": ObjectId(post_id)})
    return updated


@router.get("/", response_model=List[PostResponse])
async def list_posts(
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
):
    """List posts with optional status filter and pagination."""
    query: dict = {}
    if status is not None:
        query["status"] = status

    cursor = db.posts.find(query).sort("created_at", -1).skip(skip).limit(limit)
    posts: List[dict] = []
    async for doc in cursor:
        posts.append(doc)
    return posts


@router.delete("/{post_id}")
async def delete_post(post_id: str):
    """Cancel any scheduled job, delete the file on disk, and remove the post from DB."""
    post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")

    # Cancel the scheduler job if one exists
    cancel_post(post_id)

    # Remove the video file from disk
    delete_file(post.get("video_path", ""))

    await db.posts.delete_one({"_id": ObjectId(post_id)})
    return {"detail": "Post deleted"}
