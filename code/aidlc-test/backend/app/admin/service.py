from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.admin.schemas import AdminCourse, AdminUser, CourseUpdate, Totals, UserCreate, UserUpdate
from app.core.errors import AppError, NotFoundError
from app.core.security import hash_password
from app.models import Certificate, Course, Enrollment, User


def to_admin_user(user: User) -> AdminUser:
    return AdminUser(
        id=user.id,
        email=user.email,
        full_name=user.name,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
    )


def _get_user(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise NotFoundError("User not found")
    return user


def search_users(db: Session, q: str | None) -> list[AdminUser]:
    stmt = select(User).order_by(User.id)
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(or_(func.lower(User.name).like(like), func.lower(User.email).like(like)))
    return [to_admin_user(u) for u in db.scalars(stmt)]


def create_user(db: Session, data: UserCreate) -> AdminUser:
    email = data.email.strip().lower()
    if db.scalar(select(User).where(func.lower(User.email) == email)):
        raise AppError("A user with this email already exists")
    user = User(
        email=email,
        name=data.full_name.strip(),
        role=data.role,
        password_hash=hash_password(data.password),
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return to_admin_user(user)


def update_user(db: Session, actor: User, user_id: int, data: UserUpdate) -> AdminUser:
    user = _get_user(db, user_id)
    if user.id == actor.id and (
        data.is_active is False or (data.role is not None and data.role != "admin")
    ):
        raise AppError("You cannot deactivate or demote your own account")
    if data.full_name is not None:
        user.name = data.full_name.strip()
    if data.role is not None:
        user.role = data.role
    if data.is_active is not None:
        user.is_active = data.is_active
    db.commit()
    db.refresh(user)
    return to_admin_user(user)


def _enrollment_counts(db: Session) -> dict[int, int]:
    rows = db.execute(
        select(Enrollment.course_id, func.count(Enrollment.id)).group_by(Enrollment.course_id)
    )
    return {course_id: count for course_id, count in rows}


def _to_admin_course(course: Course, counts: dict[int, int]) -> AdminCourse:
    return AdminCourse(
        id=course.id,
        title=course.title,
        description=course.description or "",
        is_published=course.status == "published",
        instructor_name=course.instructor.name if course.instructor else None,
        enrollment_count=counts.get(course.id, 0),
    )


def list_courses(db: Session) -> list[AdminCourse]:
    counts = _enrollment_counts(db)
    return [_to_admin_course(c, counts) for c in db.scalars(select(Course).order_by(Course.id))]


def _get_course(db: Session, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise NotFoundError("Course not found")
    return course


def update_course(db: Session, course_id: int, data: CourseUpdate) -> AdminCourse:
    course = _get_course(db, course_id)
    if data.title is not None:
        course.title = data.title.strip()
    if data.description is not None:
        course.description = data.description
    if data.is_published is not None:
        course.status = "published" if data.is_published else "draft"
    db.commit()
    db.refresh(course)
    return _to_admin_course(course, _enrollment_counts(db))


def delete_course(db: Session, course_id: int) -> None:
    course = _get_course(db, course_id)
    for model in (Enrollment, Certificate):
        for row in db.scalars(select(model).where(model.course_id == course_id)):
            db.delete(row)
    db.delete(course)
    db.commit()


def totals(db: Session) -> Totals:
    def count(model) -> int:
        return db.scalar(select(func.count()).select_from(model)) or 0

    return Totals(
        users=count(User),
        courses=count(Course),
        enrollments=count(Enrollment),
        certificates=count(Certificate),
    )
