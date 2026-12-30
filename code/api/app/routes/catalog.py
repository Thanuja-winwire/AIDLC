"""Catalogs every signed-in user can read."""

from fastapi import APIRouter, Depends

from app.dependencies import DbSession, get_current_user
from app.schemas import ProgramOut, SkillOut
from app.services import programs, skills

router = APIRouter(tags=["catalog"], dependencies=[Depends(get_current_user)])


@router.get("/skills", response_model=list[SkillOut])
def list_skills(db: DbSession):
    return skills.list_skills(db)


@router.get("/programs", response_model=list[ProgramOut])
def list_programs(db: DbSession):
    return programs.list_programs(db, include_inactive=False)
