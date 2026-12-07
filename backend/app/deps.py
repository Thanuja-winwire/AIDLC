from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Course, Enrollment, User
from app.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)


def get_current_user(
    token: str | None = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> User:
    """Resolve the bearer token to an active user, or answer 401."""
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise unauthorized
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise unauthorized
    user = db.get(User, int(payload["sub"]))
    if user is None or not user.is_active:
        raise unauthorized
    return user


def require_roles(*roles: str):
    """Dependency factory: allow only users whose role is in `roles` (403 otherwise)."""

    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "You do not have permission")
        return user

    return checker


def get_course_or_404(db: Session, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Course not found")
    return course


def can_manage_course(user: User, course: Course) -> bool:
    """Admins and the course's own instructor manage a course."""
    return user.role == "admin" or (user.role == "instructor" and course.instructor_id == user.id)


def require_course_access(
    course_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Course:
    """Guard for course content: enrolled student, the owning instructor, or an admin.

    Unknown course -> 404. Anyone else (e.g. a student who is not enrolled) -> 403.
    """
    course = get_course_or_404(db, course_id)
    if can_manage_course(user, course):
        return course
    if user.role == "student":
        enrolled = (
            db.query(Enrollment)
            .filter(Enrollment.student_id == user.id, Enrollment.course_id == course_id)
            .first()
        )
        if enrolled:
            return course
    raise HTTPException(status.HTTP_403_FORBIDDEN, "Enroll in this course to access its content")
