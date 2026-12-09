from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.instructor import service
from app.instructor.schemas import RosterEntry
from app.models import User

router = APIRouter(prefix="/instructor", tags=["instructor"])


@router.get("/courses/{course_id}/roster", response_model=list[RosterEntry])
def course_roster(
    course_id: int,
    user: User = Depends(require_role("instructor")),
    db: Session = Depends(get_db),
):
    return service.get_roster(db, course_id, user)
