import logging
import smtplib
from email.message import EmailMessage

from app.config import get_settings

logger = logging.getLogger("app.email")


def build_reset_link(token: str) -> str:
    return f"{get_settings().frontend_origin.rstrip('/')}/reset-password?token={token}"


def send_reset_email(to_email: str, token: str) -> None:
    """Send the reset link by SMTP, or log it to the console when SMTP is not configured."""
    settings = get_settings()
    link = build_reset_link(token)

    if not settings.smtp_host:
        logger.warning("SMTP not configured. Password reset link for %s: %s", to_email, link)
        print(f"[password-reset] link for {to_email}: {link}", flush=True)
        return

    message = EmailMessage()
    message["Subject"] = "Reset your password"
    message["From"] = settings.smtp_from
    message["To"] = to_email
    message.set_content(
        "We received a request to reset your password.\n\n"
        f"Use this link to choose a new one (valid for {settings.reset_token_ttl_minutes} minutes, "
        f"single use):\n{link}\n\n"
        "If you did not request this, you can ignore this email."
    )
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
            smtp.starttls()
            if settings.smtp_username:
                smtp.login(settings.smtp_username, settings.smtp_password)
            smtp.send_message(message)
    except Exception:  # never reveal delivery problems to the caller (keeps the response neutral)
        logger.exception("Failed to send password reset email to %s", to_email)
