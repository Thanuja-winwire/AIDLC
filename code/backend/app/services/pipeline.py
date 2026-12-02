from typing import List

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Lead, PipelineStage, StageHistory, User
from app.schemas import BoardColumn, HistoryOut, MoveIn, StageBrief, StageCreate, StageUpdate
from app.security import scope_query
from app.services import leads as lead_service


def ordered_stages(db: Session) -> List[PipelineStage]:
    return db.query(PipelineStage).order_by(PipelineStage.position, PipelineStage.id).all()


def _renumber(stages: List[PipelineStage]) -> None:
    for index, stage in enumerate(stages):
        stage.position = index


def _name_taken(db: Session, name: str, exclude_id: int = None) -> bool:
    q = db.query(PipelineStage).filter(func.lower(PipelineStage.name) == name.lower())
    if exclude_id is not None:
        q = q.filter(PipelineStage.id != exclude_id)
    return q.first() is not None


def create_stage(db: Session, data: StageCreate) -> PipelineStage:
    name = data.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Stage name is required")
    if data.is_won and data.is_lost:
        raise HTTPException(status_code=400, detail="A stage cannot be both won and lost")
    if _name_taken(db, name):
        raise HTTPException(status_code=409, detail="Stage name already exists")
    stages = ordered_stages(db)
    stage = PipelineStage(name=name, position=len(stages), is_won=data.is_won, is_lost=data.is_lost)
    db.add(stage)
    db.flush()
    if data.is_won or data.is_lost:
        stages.append(stage)
    else:
        # Keep open stages ahead of the closing (won/lost) stages.
        index = next((i for i, s in enumerate(stages) if s.is_won or s.is_lost), len(stages))
        stages.insert(index, stage)
    _renumber(stages)
    db.commit()
    db.refresh(stage)
    return stage


def update_stage(db: Session, stage_id: int, data: StageUpdate) -> PipelineStage:
    stage = db.get(PipelineStage, stage_id)
    if stage is None:
        raise HTTPException(status_code=404, detail="Stage not found")
    values = data.model_dump(exclude_unset=True)
    if values.get("name") is not None:
        name = values["name"].strip()
        if not name:
            raise HTTPException(status_code=400, detail="Stage name is required")
        if _name_taken(db, name, exclude_id=stage.id):
            raise HTTPException(status_code=409, detail="Stage name already exists")
        stage.name = name
    if values.get("position") is not None:
        stages = [s for s in ordered_stages(db) if s.id != stage.id]
        stages.insert(min(values["position"], len(stages)), stage)
        _renumber(stages)
    db.commit()
    db.refresh(stage)
    return stage


def delete_stage(db: Session, stage_id: int) -> None:
    stage = db.get(PipelineStage, stage_id)
    if stage is None:
        raise HTTPException(status_code=404, detail="Stage not found")
    if stage.is_won or stage.is_lost:
        raise HTTPException(status_code=400, detail="The Won and Lost stages cannot be deleted")
    if db.query(Lead).filter(Lead.stage_id == stage.id).count() > 0:
        raise HTTPException(status_code=409, detail="Stage is in use by leads")
    if (
        db.query(StageHistory)
        .filter((StageHistory.from_stage_id == stage.id) | (StageHistory.to_stage_id == stage.id))
        .count()
        > 0
    ):
        raise HTTPException(status_code=409, detail="Stage has lead history and cannot be deleted")
    db.delete(stage)
    db.flush()
    _renumber(ordered_stages(db))
    db.commit()


def board(db: Session, user: User) -> List[BoardColumn]:
    leads = scope_query(db.query(Lead), Lead, user).order_by(Lead.updated_at.desc(), Lead.id.desc()).all()
    by_stage = {}
    for lead in leads:
        by_stage.setdefault(lead.stage_id, []).append(lead)
    columns = []
    for stage in ordered_stages(db):
        items = by_stage.get(stage.id, [])
        columns.append(
            BoardColumn(
                stage=StageBrief(id=stage.id, name=stage.name, position=stage.position),
                count=len(items),
                total_value=float(sum(float(i.estimated_value or 0) for i in items)),
                leads=[lead_service.to_out(i) for i in items],
            )
        )
    return columns


def move_lead(db: Session, user: User, lead_id: int, data: MoveIn) -> Lead:
    lead = lead_service.get_visible(db, user, lead_id)
    stage = db.get(PipelineStage, data.stage_id)
    if stage is None:
        raise HTTPException(status_code=404, detail="Stage not found")
    if lead.status == "converted":
        raise HTTPException(status_code=400, detail="Converted leads cannot be moved")
    if lead.stage_id == stage.id:
        return lead
    previous = lead.stage_id
    lead.stage_id = stage.id
    lead.status = lead_service.status_for_stage(stage)
    lead_service.add_history(db, lead, previous, stage.id, user.id)
    db.commit()
    db.refresh(lead)
    return lead


def history(db: Session, user: User, lead_id: int) -> List[HistoryOut]:
    lead = lead_service.get_visible(db, user, lead_id)
    rows = (
        db.query(StageHistory)
        .filter(StageHistory.lead_id == lead.id)
        .order_by(StageHistory.changed_at, StageHistory.id)
        .all()
    )
    return [
        HistoryOut(
            id=r.id,
            from_stage_name=r.from_stage.name if r.from_stage else None,
            to_stage_name=r.to_stage.name,
            changed_by_name=r.changed_by_user.name,
            changed_at=r.changed_at,
        )
        for r in rows
    ]
