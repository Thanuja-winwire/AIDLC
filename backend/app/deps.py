from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Course, Enrollment, User
from app.security import decode_access_token

bearer = HTTPBearer(auto_error=False)


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """Validates the JWT and re-reads the user (and role) from the database (BR-A5)."""
    if creds is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user_id = decode_access_token(creds.credentials)
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user


def require_roles(*roles: str):
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="You do not have permission to do this")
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
