from .auth import router as auth_router
from .accounts import router as accounts_router
from .posts import router as posts_router

__all__ = ["auth_router", "accounts_router", "posts_router"]
