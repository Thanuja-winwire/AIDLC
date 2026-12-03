from fastapi import APIRouter, Depends

from app.categories import CATEGORIES
from app.models import User
from app.security import get_current_user

router = APIRouter(prefix="/api/categories", tags=["categories"])


@router.get("", response_model=list[str])
def list_categories(_: User = Depends(get_current_user)) -> list[str]:
    return CATEGORIES
