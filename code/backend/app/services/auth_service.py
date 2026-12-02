from sqlalchemy.orm import Session

from app.errors import AuthenticationError, BadRequestError, ConflictError, NotFoundError
from app.models import Role, User
from app.schemas import RegisterRequest, TokenOut, UserCreate, UserOut, UserUpdate
from app.security import create_access_token, hash_password, verify_password


def login(db: Session, username: str, password: str) -> TokenOut:
    user = db.query(User).filter(User.username == username).first()
    if user is None or not user.is_active or not verify_password(password, user.password_hash):
        raise AuthenticationError("Invalid username or password")
    token = create_access_token(user.id, user.role.value)
    return TokenOut(access_token=token, user=UserOut.model_validate(user))


def _create(db: Session, username: str, password: str, full_name: str, role: Role) -> User:
    if db.query(User).filter(User.username == username).first():
        raise ConflictError("Username already exists")
    user = User(
        username=username, password_hash=hash_password(password),
        full_name=full_name, role=role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def register_customer(db: Session, data: RegisterRequest) -> User:
    """Public registration always creates a customer (BR-AUTH-2)."""
    return _create(db, data.username, data.password, data.full_name, Role.customer)


def create_user(db: Session, data: UserCreate) -> User:
    return _create(db, data.username, data.password, data.full_name, data.role)


def list_users(db: Session, role: Role | None = None) -> list[User]:
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    return q.order_by(User.id).all()


def update_user(db: Session, actor: User, user_id: int, data: UserUpdate) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise NotFoundError("User not found")
    if user.id == actor.id and (
        data.is_active is False or (data.role is not None and data.role != user.role)
    ):
        raise BadRequestError("You cannot deactivate yourself or change your own role")
    if data.full_name is not None:
        user.full_name = data.full_name
    if data.role is not None:
        user.role = data.role
    if data.is_active is not None:
        user.is_active = data.is_active
    if data.password is not None:
        user.password_hash = hash_password(data.password)
    db.commit()
    db.refresh(user)
    return user
