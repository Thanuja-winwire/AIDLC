"""Manager-only team routes (BR-04, BR-06)."""

from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.dependencies import DbSession, PathId, require_role
from app.models import Role, User
from app.schemas import AssignmentCreate, AssignmentOut, MemberOverview, UserOut
from app.services import assignments, team

router = APIRouter(prefix="/team", tags=["team"])

Manager = Annotated[User, Depends(require_role(Role.MANAGER))]


@router.get("", response_model=list[UserOut])
def list_team(manager: Manager, db: DbSession):
    return team.list_direct_reports(db, manager)


@router.get("/{employee_id}", response_model=MemberOverview)
def member_overview(employee_id: PathId, manager: Manager, db: DbSession):
    return team.get_member_overview(db, manager, employee_id)


@router.post(
    "/{employee_id}/assignments",
    response_model=AssignmentOut,
    status_code=status.HTTP_201_CREATED,
)
def assign_training(
    employee_id: PathId, data: AssignmentCreate, manager: Manager, db: DbSession
):
    employee = team.get_report(db, manager, employee_id)
    return assignments.create_assignment(db, manager, employee, data.program_id)
