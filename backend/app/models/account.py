from __future__ import annotations

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, BeforeValidator, Field

PyObjectId = Annotated[str, BeforeValidator(str)]


class AccountInDB(BaseModel):
    id: PyObjectId = Field(alias="_id")
    ig_user_id: str
    ig_username: str
    access_token: str
    profile_picture_url: str = ""
    connected_at: datetime

    model_config = {"populate_by_name": True}


class AccountResponse(BaseModel):
    id: PyObjectId = Field(alias="_id")
    ig_user_id: str
    ig_username: str
    profile_picture_url: str = ""
    connected_at: datetime

    model_config = {"populate_by_name": True, "from_attributes": True}
