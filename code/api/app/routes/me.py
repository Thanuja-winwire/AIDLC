"""The signed-in user's own skills, training and progress (BR-05)."""

from fastapi import APIRouter, status

from app.dependencies import CurrentUser, DbSession, PathId
from app.schemas import (
    AssignmentOut,
    LevelIn,
    ProgressSummary,
    StatusIn,
    UserSkillCreate,
    UserSkillOut,
)
from app.services import assignments, profiles

router = APIRouter(prefix="/me", tags=["me"])


@router.get("/skills", response_model=list[UserSkillOut])
def list_skills(user: CurrentUser, db: DbSession):
    return profiles.list_user_skills(db, user.id)


@router.post("/skills", response_model=UserSkillOut, status_code=status.HTTP_201_CREATED)
def add_skill(data: UserSkillCreate, user: CurrentUser, db: DbSession):
    return profiles.add_skill(db, user, data)


@router.patch("/skills/{skill_id}", response_model=UserSkillOut)
def change_level(skill_id: PathId, data: LevelIn, user: CurrentUser, db: DbSession):
    return profiles.change_level(db, user, skill_id, data.level)


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_skill(skill_id: PathId, user: CurrentUser, db: DbSession) -> None:
    profiles.remove_skill(db, user, skill_id)


@router.get("/assignments", response_model=list[AssignmentOut])
def list_assignments(user: CurrentUser, db: DbSession):
    return assignments.list_assignments(db, user.id)


@router.patch("/assignments/{assignment_id}", response_model=AssignmentOut)
def update_status(
    assignment_id: PathId, data: StatusIn, user: CurrentUser, db: DbSession
):
    return assignments.update_status(db, user, assignment_id, data.status)


@router.get("/progress", response_model=ProgressSummary)
def progress(user: CurrentUser, db: DbSession):
    return assignments.summarize(db, user.id)
