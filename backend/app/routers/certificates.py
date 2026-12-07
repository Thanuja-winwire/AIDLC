from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_roles
from app.models import Certificate, Course, User
from app.services import certificate_service

router = APIRouter(prefix="/api/certificates", tags=["certificates"])


class CertificateOut(BaseModel):
    code: str
    course_id: int
    course_title: str
    issued_at: datetime | None = None


class VerifyOut(BaseModel):
    valid: bool
    student_name: str
    course_title: str
    issued_at: datetime | None = None


@router.get("/me", response_model=list[CertificateOut])
def my_certificates(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    rows = (
        db.query(Certificate, Course)
        .join(Course, Course.id == Certificate.course_id)
        .filter(Certificate.student_id == user.id)
        .order_by(Certificate.issued_at.desc(), Certificate.id.desc())
        .all()
    )
    return [
        CertificateOut(code=c.code, course_id=c.course_id, course_title=course.title, issued_at=c.issued_at)
        for c, course in rows
    ]


@router.get("/verify/{code}", response_model=VerifyOut)
def verify_certificate(code: str, db: Session = Depends(get_db)):
    """Public: anyone with a certificate ID can check it."""
    result = certificate_service.verify(db, code)
    if result is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Certificate not found")
    return result


@router.get("/{code}/download")
def download_certificate(
    code: str,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    cert = certificate_service.get_by_code(db, code)
    if cert is None or cert.student_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Certificate not found")
    path = certificate_service.render_pdf(db, cert)
    return FileResponse(path, media_type="application/pdf", filename=f"certificate-{cert.code}.pdf")
