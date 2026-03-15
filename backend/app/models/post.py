from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Annotated, List, Optional

from pydantic import BaseModel, BeforeValidator, Field

PyObjectId = Annotated[str, BeforeValidator(str)]


class PostStatus(str, Enum):
    pending = "pending"
    scheduled = "scheduled"
    publishing = "publishing"
    published = "published"
    failed = "failed"


class PostSource(str, Enum):
    local_upload = "local_upload"
    google_drive = "google_drive"


class PostInDB(BaseModel):
    id: PyObjectId = Field(alias="_id")
    caption: str = ""
    video_path: str
    source: PostSource
    status: PostStatus = PostStatus.pending
    account_ids: List[str] = []
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    error_message: Optional[str] = None
    created_at: datetime

    model_config = {"populate_by_name": True}


class PostCreate(BaseModel):
    caption: str = ""
    account_ids: List[str]
    scheduled_at: Optional[datetime] = None


class PostResponse(BaseModel):
    id: PyObjectId = Field(alias="_id")
    caption: str = ""
    video_path: str
    source: PostSource
    status: PostStatus = PostStatus.pending
    account_ids: List[str] = []
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    error_message: Optional[str] = None
    created_at: datetime

    model_config = {"populate_by_name": True, "from_attributes": True}
