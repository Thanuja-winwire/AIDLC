"""Certificates (US-11): issue once at 100% progress, render a PDF once, verify by code."""

import secrets
from pathlib import Path

from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.models import (
    Assignment,
    Certificate,
    Course,
    Enrollment,
    Lesson,
    LessonCompletion,
    Quiz,
    QuizAttempt,
    Submission,
    User,
)


def course_progress(db: Session, student_id: int, course_id: int) -> tuple[int, int]:
    """Returns (completed_items, total_items): lessons + quizzes attempted + assignments submitted."""
    lesson_ids = [r[0] for r in db.query(Lesson.id).filter(Lesson.course_id == course_id)]
    quiz_ids = [r[0] for r in db.query(Quiz.id).filter(Quiz.course_id == course_id)]
    assignment_ids = [r[0] for r in db.query(Assignment.id).filter(Assignment.course_id == course_id)]
    total = len(lesson_ids) + len(quiz_ids) + len(assignment_ids)
    done = 0
    if lesson_ids:
        done += (
            db.query(LessonCompletion)
            .filter(LessonCompletion.student_id == student_id, LessonCompletion.lesson_id.in_(lesson_ids))
            .count()
        )
    if quiz_ids:
        done += (
            db.query(QuizAttempt.quiz_id)
            .filter(QuizAttempt.user_id == student_id, QuizAttempt.quiz_id.in_(quiz_ids))
            .distinct()
            .count()
        )
    if assignment_ids:
        done += (
            db.query(Submission)
            .filter(Submission.student_id == student_id, Submission.assignment_id.in_(assignment_ids))
            .count()
        )
    return done, total


def _certificate_path(code: str) -> Path:
    return Path(settings.STORAGE_DIR) / "certificates" / f"{code}.pdf"


def render_pdf(db: Session, cert: Certificate) -> Path:
    """Builds the certificate PDF once; later calls return the same stored file."""
    path = _certificate_path(cert.code)
    if path.exists():
        return path
    student = db.get(User, cert.student_id)
    course = db.get(Course, cert.course_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".pdf.part")
    width, height = landscape(A4)
    pdf = canvas.Canvas(str(tmp), pagesize=landscape(A4), invariant=1)
    pdf.setTitle(f"Certificate {cert.code}")
    pdf.setStrokeColorRGB(0.31, 0.27, 0.9)
    pdf.setLineWidth(4)
    pdf.rect(30, 30, width - 60, height - 60)
    pdf.setFont("Helvetica-Bold", 34)
    pdf.drawCentredString(width / 2, height - 120, "Certificate of Completion")
    pdf.setFont("Helvetica", 16)
    pdf.drawCentredString(width / 2, height - 180, "This certifies that")
    pdf.setFont("Helvetica-Bold", 28)
    pdf.drawCentredString(width / 2, height - 230, student.name if student else "Student")
    pdf.setFont("Helvetica", 16)
    pdf.drawCentredString(width / 2, height - 280, "has successfully completed the course")
    pdf.setFont("Helvetica-Bold", 22)
    pdf.drawCentredString(width / 2, height - 325, course.title if course else "Course")
    pdf.setFont("Helvetica", 13)
    issued = cert.issued_at.strftime("%d %B %Y") if cert.issued_at else ""
    pdf.drawCentredString(width / 2, 120, f"Issued on {issued}")
    pdf.drawCentredString(width / 2, 95, f"Certificate ID: {cert.code}")
    pdf.showPage()
    pdf.save()
    tmp.replace(path)
    return path


def issue_if_complete(db: Session, student_id: int, course_id: int) -> Certificate | None:
    """Issues exactly one certificate when the enrolled student has finished every item.

    Safe to call after every progress change: returns the existing certificate if there is one,
    None when the course is not complete yet.
    """
    existing = (
        db.query(Certificate)
        .filter(Certificate.student_id == student_id, Certificate.course_id == course_id)
        .first()
    )
    if existing:
        return existing
    enrolled = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == student_id, Enrollment.course_id == course_id)
        .first()
    )
    if enrolled is None:
        return None
    done, total = course_progress(db, student_id, course_id)
    if total == 0 or done < total:
        return None
    cert = Certificate(code=secrets.token_hex(8).upper(), student_id=student_id, course_id=course_id)
    db.add(cert)
    try:
        db.commit()
    except IntegrityError:  # a concurrent request issued it first
        db.rollback()
        return (
            db.query(Certificate)
            .filter(Certificate.student_id == student_id, Certificate.course_id == course_id)
            .first()
        )
    db.refresh(cert)
    render_pdf(db, cert)
    return cert


def get_by_code(db: Session, code: str) -> Certificate | None:
    return db.query(Certificate).filter(Certificate.code == code.strip().upper()).first()


def verify(db: Session, code: str) -> dict | None:
    cert = get_by_code(db, code)
    if cert is None:
        return None
    student = db.get(User, cert.student_id)
    course = db.get(Course, cert.course_id)
    return {
        "valid": True,
        "student_name": student.name if student else "",
        "course_title": course.title if course else "",
        "issued_at": cert.issued_at,
    }
