from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user, require_role
from app.schemas.api import ProjectCreate, ProjectOut, ProjectUpdate
from app.services import project_service as svc

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=list[ProjectOut])
def list_projects(q: Optional[str] = None, status: Optional[str] = None, min_budget: Optional[Decimal] = None, max_budget: Optional[Decimal] = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [svc.project_out(db, p, user) for p in svc.list_projects(db, user, q, status, min_budget, max_budget)]


@router.post("", response_model=ProjectOut, status_code=201)
def create(data: ProjectCreate, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.project_out(db, svc.create_project(db, user, data), user)


@router.get("/{project_id}", response_model=ProjectOut)
def get(project_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.project_out(db, svc.get_project(db, user, project_id), user)


@router.put("/{project_id}", response_model=ProjectOut)
def update(project_id: int, data: ProjectUpdate, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.project_out(db, svc.update_project(db, user, project_id, data), user)


@router.post("/{project_id}/publish", response_model=ProjectOut)
def publish(project_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.project_out(db, svc.publish_project(db, user, project_id), user)


@router.post("/{project_id}/close", response_model=ProjectOut)
def close(project_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.project_out(db, svc.close_project(db, user, project_id), user)
