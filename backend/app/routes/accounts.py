from __future__ import annotations

from typing import List

from bson import ObjectId
from fastapi import APIRouter, HTTPException

from app.database import db
from app.models.account import AccountResponse

router = APIRouter(prefix="/api/accounts", tags=["accounts"])


@router.get("/", response_model=List[AccountResponse])
async def list_accounts():
    """Return all connected Instagram accounts (without access tokens)."""
    accounts: List[dict] = []
    async for doc in db.accounts.find():
        accounts.append(doc)
    return accounts


@router.delete("/{account_id}")
async def delete_account(account_id: str):
    """Delete an Instagram account by its MongoDB _id."""
    result = await db.accounts.delete_one({"_id": ObjectId(account_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Account not found")
    return {"detail": "Account deleted"}
