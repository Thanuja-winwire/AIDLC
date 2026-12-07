from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import can_manage_course, get_course_or_404, get_current_user, require_roles
from app.models import Certificate, Course, Enrollment, Lesson, LessonCompletion, User
from app.schemas import CourseSummary, EnrollmentOut, MyEnrollmentOut, ProgressOut, RosterEntry

router = APIRouter(tags=["enrollments"])


def _summary(course: Course) -> CourseSummary:
    return CourseSummary(
        id=course.id,
        title=course.title,
        description=course.description,
        category=course.category,
        status=course.status,
        instructor_id=course.instructor_id,
        instructor_name=course.instructor.name if course.instructor else "",
        created_at=course.created_at,
    )


def _progress(db: Session, student_id: int, course_id: int) -> ProgressOut:
    lesson_ids = [row[0] for row in db.query(Lesson.id).filter(Lesson.course_id == course_id)]
    total = len(lesson_ids)
    done = 0
    if lesson_ids:
        done = (
            db.query(LessonCompletion)
            .filter(
                LessonCompletion.student_id == student_id,
                LessonCompletion.lesson_id.in_(lesson_ids),
            )
            .count()
        )
    percent = int(round(done * 100 / total)) if total else 0
    return ProgressOut(completed_items=done, total_items=total, percent=percent)


@router.post(
    "/courses/{course_id}/enroll",
    response_model=EnrollmentOut,
    status_code=status.HTTP_201_CREATED,
)
def enroll(
    course_id: int,
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    """A student enrolls in a published course (AC1). Enrolling twice -> 409."""
    course = get_course_or_404(db, course_id)
    if course.status != "published":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Course not found")
    existing = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == user.id, Enrollment.course_id == course_id)
        .first()
    )
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "Already enrolled in this course")
    enrollment = Enrollment(student_id=user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return EnrollmentOut(course_id=course_id, enrolled_at=enrollment.enrolled_at)


@router.get("/enrollments/me", response_model=list[MyEnrollmentOut])
def my_enrollments(
    user: User = Depends(require_roles("student")),
    db: Session = Depends(get_db),
):
    """The student's enrolled courses with progress (AC3)."""
    enrollments = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == user.id)
        .order_by(Enrollment.enrolled_at.desc(), Enrollment.id.desc())
        .all()
    )
    result = []
    for enrollment in enrollments:
        cert = (
            db.query(Certificate)
            .filter(
                Certificate.student_id == user.id,
                Certificate.course_id == enrollment.course_id,
            )
            .first()
        )
        result.append(
            MyEnrollmentOut(
                course=_summary(enrollment.course),
                progress=_progress(db, user.id, enrollment.course_id),
                certificate_code=cert.code if cert else None,
            )
        )
    return result


@router.get("/courses/{course_id}/roster", response_model=list[RosterEntry])
def course_roster(
    course_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Enrolled students with progress, for the course's instructor or an admin (AC4)."""
    course = get_course_or_404(db, course_id)
    if not can_manage_course(user, course):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You do not have permission")
    rows = (
        db.query(Enrollment, User)
        .join(User, User.id == Enrollment.student_id)
        .filter(Enrollment.course_id == course_id)
        .order_by(Enrollment.enrolled_at, Enrollment.id)
        .all()
    )
    return [
        RosterEntry(
            student_id=student.id,
            name=student.name,
            email=student.email,
            enrolled_at=enrollment.enrolled_at,
            percent=_progress(db, student.id, course_id).percent,
        )
        for enrollment, student in rows
    ]
