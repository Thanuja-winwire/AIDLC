import secrets

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ForbiddenError, NotFoundError
from app.models import (
    Attempt,
    Certificate,
    Enrollment,
    Lesson,
    LessonProgress,
    User,
)


def _new_code() -> str:
    return "CERT-" + secrets.token_hex(6).upper()


def is_eligible(db: Session, enrollment: Enrollment) -> bool:
    """All lessons complete and, if the course has an assessment, a passed attempt."""
    course = enrollment.course
    lesson_ids = set(
        db.scalars(select(Lesson.id).where(Lesson.course_id == course.id)).all()
    )
    done_ids = set(
        db.scalars(
            select(LessonProgress.lesson_id).where(
                LessonProgress.enrollment_id == enrollment.id
            )
        ).all()
    )
    if not lesson_ids <= done_ids:
        return False
    if course.assessment is not None:
        passed = db.scalars(
            select(Attempt.id).where(
                Attempt.enrollment_id == enrollment.id,
                Attempt.assessment_id == course.assessment.id,
                Attempt.passed.is_(True),
            )
        ).first()
        if passed is None:
            return False
    return True


def issue_if_eligible(db: Session, enrollment_id: int) -> Certificate | None:
    """Issue the certificate once the enrollment is complete. Idempotent:
    an existing certificate is returned unchanged. Returns None if not eligible."""
    enrollment = db.get(Enrollment, enrollment_id)
    if enrollment is None:
        return None
    existing = db.scalars(
        select(Certificate).where(Certificate.enrollment_id == enrollment.id)
    ).first()
    if existing is not None:
        return existing
    if not is_eligible(db, enrollment):
        return None
    cert = Certificate(
        certificate_code=_new_code(),
        user_id=enrollment.user_id,
        course_id=enrollment.course_id,
        enrollment_id=enrollment.id,
        learner_name=enrollment.user.name,
        course_title=enrollment.course.title,
    )
    db.add(cert)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return db.scalars(
            select(Certificate).where(Certificate.enrollment_id == enrollment.id)
        ).first()
    return cert


def list_for_user(db: Session, user_id: int) -> list[Certificate]:
    return list(
        db.scalars(
            select(Certificate)
            .where(Certificate.user_id == user_id)
            .order_by(Certificate.issued_at.desc(), Certificate.id.desc())
        ).all()
    )


def get_for_download(db: Session, certificate_id: int, user: User) -> Certificate:
    cert = db.get(Certificate, certificate_id)
    if cert is None:
        raise NotFoundError("Certificate not found")
    if cert.user_id != user.id and user.role != "admin":
        raise ForbiddenError("You do not have access to this certificate")
    return cert
