"""Administrator-only routes (BR-04)."""

from fastapi import APIRouter, Depends, status

from app.dependencies import CurrentUser, DbSession, PathId, require_role
from app.models import Role
from app.schemas import (
    DepartmentOut,
    EmployeeCreate,
    EmployeeUpdate,
    NameIn,
    ProgramCreate,
    ProgramOut,
    ProgramUpdate,
    SkillOut,
    UserOut,
)
from app.services import departments, employees, programs, skills

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_role(Role.ADMIN))],
)

CREATED = status.HTTP_201_CREATED
NO_CONTENT = status.HTTP_204_NO_CONTENT


# Employees


@router.get("/employees", response_model=list[UserOut])
def list_employees(db: DbSession):
    return employees.list_employees(db)


@router.post("/employees", response_model=UserOut, status_code=CREATED)
def create_employee(data: EmployeeCreate, db: DbSession):
    return employees.create_employee(db, data)


@router.get("/employees/{employee_id}", response_model=UserOut)
def get_employee(employee_id: PathId, db: DbSession):
    return employees.get_employee(db, employee_id)


@router.patch("/employees/{employee_id}", response_model=UserOut)
def update_employee(
    employee_id: PathId, data: EmployeeUpdate, actor: CurrentUser, db: DbSession
):
    return employees.update_employee(db, actor, employee_id, data)


# Departments


@router.get("/departments", response_model=list[DepartmentOut])
def list_departments(db: DbSession):
    return departments.list_departments(db)


@router.post("/departments", response_model=DepartmentOut, status_code=CREATED)
def create_department(data: NameIn, db: DbSession):
    return departments.create_department(db, data)


@router.patch("/departments/{department_id}", response_model=DepartmentOut)
def rename_department(department_id: PathId, data: NameIn, db: DbSession):
    return departments.rename_department(db, department_id, data)


@router.delete("/departments/{department_id}", status_code=NO_CONTENT)
def delete_department(department_id: PathId, db: DbSession) -> None:
    departments.delete_department(db, department_id)


# Skills


@router.post("/skills", response_model=SkillOut, status_code=CREATED)
def create_skill(data: NameIn, db: DbSession):
    return skills.create_skill(db, data)


@router.patch("/skills/{skill_id}", response_model=SkillOut)
def rename_skill(skill_id: PathId, data: NameIn, db: DbSession):
    return skills.rename_skill(db, skill_id, data)


@router.delete("/skills/{skill_id}", status_code=NO_CONTENT)
def delete_skill(skill_id: PathId, db: DbSession) -> None:
    skills.delete_skill(db, skill_id)


# Training programs


@router.get("/programs", response_model=list[ProgramOut])
def list_programs(db: DbSession):
    return programs.list_programs(db, include_inactive=True)


@router.post("/programs", response_model=ProgramOut, status_code=CREATED)
def create_program(data: ProgramCreate, db: DbSession):
    return programs.create_program(db, data)


@router.patch("/programs/{program_id}", response_model=ProgramOut)
def update_program(program_id: PathId, data: ProgramUpdate, db: DbSession):
    return programs.update_program(db, program_id, data)


@router.delete("/programs/{program_id}", status_code=NO_CONTENT)
def delete_program(program_id: PathId, db: DbSession) -> None:
    programs.delete_program(db, program_id)
