from __future__ import annotations

import logging
from datetime import datetime, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from bson import ObjectId

from app.config import settings
from app.database import db
from app.services.instagram import publish_reel

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


def start_scheduler() -> None:
    """Start the APScheduler instance (idempotent)."""
    if not scheduler.running:
        scheduler.start()
        logger.info("APScheduler started")


async def publish_scheduled_post(post_id: str) -> None:
    """Job callback: load the post, publish to all linked accounts, update status."""
    post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if post is None:
        logger.warning("Scheduled post %s not found in DB", post_id)
        return

    await db.posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": {"status": "publishing"}},
    )

    video_url = f"{settings.PUBLIC_BASE_URL}/{post['video_path']}"
    errors: list[str] = []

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
            logger.exception(
                "Failed to publish post %s to account %s", post_id, account_id
            )
            errors.append(f"Account {account_id}: {exc}")

    if errors:
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$set": {
                    "status": "failed",
                    "error_message": "; ".join(errors),
                }
            },
        )
    else:
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {
                "$set": {
                    "status": "published",
                    "published_at": datetime.now(timezone.utc),
                }
            },
        )


def schedule_post(post_id: str, run_at: datetime) -> str:
    """Add a one-shot job for publishing a post at the given time.

    Returns the APScheduler job id.
    """
    job_id = f"post_{post_id}"
    scheduler.add_job(
        publish_scheduled_post,
        "date",
        run_date=run_at,
        args=[post_id],
        id=job_id,
        replace_existing=True,
    )
    logger.info("Scheduled post %s for %s", post_id, run_at.isoformat())
    return job_id


def cancel_post(post_id: str) -> None:
    """Remove a scheduled job for the given post, if it exists."""
    job_id = f"post_{post_id}"
    try:
        scheduler.remove_job(job_id)
        logger.info("Cancelled scheduled job for post %s", post_id)
    except Exception:
        logger.debug("No scheduled job found for post %s", post_id)


async def reschedule_pending_posts() -> None:
    """On startup, re-register all SCHEDULED posts with the scheduler."""
    cursor = db.posts.find({"status": "scheduled", "scheduled_at": {"$ne": None}})
    count = 0
    async for post in cursor:
        post_id = str(post["_id"])
        scheduled_at: datetime = post["scheduled_at"]

        # If the scheduled time is in the past, fire immediately
        if scheduled_at.tzinfo is None:
            scheduled_at = scheduled_at.replace(tzinfo=timezone.utc)

        now = datetime.now(timezone.utc)
        run_at = scheduled_at if scheduled_at > now else now
        schedule_post(post_id, run_at)
        count += 1

    logger.info("Rescheduled %d pending posts on startup", count)
