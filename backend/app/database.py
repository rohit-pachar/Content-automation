import motor.motor_asyncio
from pymongo import IndexModel, ASCENDING

from app.config import settings

client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URI)
db = client[settings.DB_NAME]


async def init_indexes() -> None:
    """Create required indexes on application startup."""
    # Unique index on accounts.ig_user_id
    await db.accounts.create_indexes(
        [IndexModel([("ig_user_id", ASCENDING)], unique=True)]
    )

    # Compound index on posts (status, scheduled_at)
    await db.posts.create_indexes(
        [IndexModel([("status", ASCENDING), ("scheduled_at", ASCENDING)])]
    )
