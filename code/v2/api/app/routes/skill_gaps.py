"""Skill gap routes (BR-04, BR-44, BR-45)."""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import CurrentUser, DbSession, PathId, require_role
from app.models import Role, User
from app.schemas import GapOverview, GapReport
from app.services import skill_gaps

router = APIRouter(prefix="/skill-gaps", tags=["skill-gaps"])

Manager = Annotated[User, Depends(require_role(Role.MANAGER))]
AdminOnly = Depends(require_role(Role.ADMIN))


@router.get("/me", response_model=GapReport)
def my_gaps(user: CurrentUser, db: DbSession):
    return skill_gaps.get_report(db, user)


@router.get("/team", response_model=GapOverview)
def team_overview(manager: Manager, db: DbSession):
    return skill_gaps.get_team_overview(db, manager)


@router.get("/team/{employee_id}", response_model=GapReport)
def team_member(employee_id: PathId, manager: Manager, db: DbSession):
    return skill_gaps.get_team_member_report(db, manager, employee_id)


@router.get("/organisation", response_model=GapOverview, dependencies=[AdminOnly])
def organisation_overview(db: DbSession):
    return skill_gaps.get_organisation_overview(db)


@router.get("/organisation/{user_id}", response_model=GapReport, dependencies=[AdminOnly])
def organisation_member(user_id: PathId, db: DbSession):
    return skill_gaps.get_organisation_member_report(db, user_id)
