from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.certificates import service
from app.certificates.pdf import render_certificate_pdf
from app.certificates.schemas import CertificateOut
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/certificates", tags=["certificates"])


@router.get("/me", response_model=list[CertificateOut])
def my_certificates(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return service.list_for_user(db, user.id)


@router.get("/{certificate_id}/pdf")
def download_pdf(
    certificate_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cert = service.get_for_download(db, certificate_id, user)
    return Response(
        content=render_certificate_pdf(cert),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{cert.certificate_code}.pdf"'
        },
    )
