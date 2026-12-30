"""One error format for the whole API: {"detail": str, "code": str}."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from starlette.exceptions import HTTPException as StarletteHTTPException


class AppError(Exception):
    """A rejected request, with the HTTP status and a stable machine-readable code."""

    def __init__(self, status_code: int, code: str, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.code = code
        self.detail = detail


def not_authenticated() -> AppError:
    return AppError(401, "not_authenticated", "Please sign in to continue.")


def not_found(what: str = "Record") -> AppError:
    return AppError(404, "not_found", f"{what} was not found.")


# Fragments of SQLite's "UNIQUE constraint failed: ..." message.
_UNIQUE_CONFLICTS = (
    ("users.email", "duplicate_email", "That email address is already in use."),
    ("departments.name_key", "duplicate_name", "That name is already in use."),
    ("skills.name_key", "duplicate_name", "That name is already in use."),
    ("job_roles.name_key", "duplicate_name", "That name is already in use."),
    ("training_programs.title_key", "duplicate_name", "That title is already in use."),
    ("user_skills.user_id", "duplicate_skill", "That skill is already on the profile."),
    ("assignments.user_id", "already_assigned", "That program is already assigned."),
)


def conflict_from_integrity_error(error: IntegrityError) -> AppError:
    """Translate a database constraint failure into the matching 409 error."""
    message = str(error.orig)
    if "UNIQUE constraint failed" in message:
        for fragment, code, detail in _UNIQUE_CONFLICTS:
            if fragment in message:
                return AppError(409, code, detail)
    if "FOREIGN KEY constraint failed" in message:
        return AppError(409, "in_use", "That record is in use.")
    return AppError(409, "conflict", "The change conflicts with existing data.")


def _response(status_code: int, code: str, detail: str) -> JSONResponse:
    headers = {"WWW-Authenticate": "Bearer"} if status_code == 401 else None
    return JSONResponse(
        {"detail": detail, "code": code}, status_code=status_code, headers=headers
    )


_HTTP_CODES = {
    401: "not_authenticated",
    403: "forbidden",
    404: "not_found",
    405: "method_not_allowed",
}


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, error: AppError) -> JSONResponse:
        return _response(error.status_code, error.code, error.detail)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, error: RequestValidationError
    ) -> JSONResponse:
        problems = []
        for item in error.errors():
            field = ".".join(str(part) for part in item["loc"][1:])
            message = item["msg"].removeprefix("Value error, ")
            problems.append(f"{field}: {message}" if field else message)
        return _response(422, "invalid_input", "; ".join(problems))

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_error(
        _request: Request, error: StarletteHTTPException
    ) -> JSONResponse:
        code = _HTTP_CODES.get(error.status_code, "error")
        return _response(error.status_code, code, str(error.detail))

    @app.exception_handler(IntegrityError)
    async def handle_integrity_error(
        _request: Request, error: IntegrityError
    ) -> JSONResponse:
        conflict = conflict_from_integrity_error(error)
        return _response(conflict.status_code, conflict.code, conflict.detail)
