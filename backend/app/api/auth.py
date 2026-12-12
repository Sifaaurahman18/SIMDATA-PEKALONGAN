from datetime import timedelta

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import (
    ABSOLUTE_TIMEOUT,
    CSRF_COOKIE,
    SESSION_COOKIE,
    client_ip,
    csrf_protect,
    current_user,
    hit_rate_limit,
)
from app.core.config import settings
from app.core.security import (
    email_domain_allowed,
    hash_password,
    hash_token,
    new_token,
    password_problems,
    verify_password,
)
from app.db.session import get_db
from app.models import AuthSession, User
from app.models.user import as_utc, utcnow
from app.schemas.auth import LoginIn, RegisterIn, UserOut

router = APIRouter(prefix="/auth", tags=["autentikasi"], dependencies=[Depends(csrf_protect)])

MAX_FAILED = 5
LOCK_FOR = timedelta(minutes=15)
_secure = settings.app_env != "development"


def _set_csrf(response: Response) -> str:
    token = new_token()
    response.set_cookie(
        CSRF_COOKIE, token, httponly=False, secure=_secure, samesite="strict", path="/"
    )
    return token


@router.get("/csrf", status_code=204)
def csrf(response: Response) -> None:
    """Menerbitkan cookie CSRF sebelum permintaan non-GET pertama (daftar / masuk)."""
    _set_csrf(response)


@router.get("/contact")
def contact() -> dict[str, str]:
    """Kontak penanggung jawab persetujuan akun (publik, tanpa data pribadi pengguna)."""
    return {
        "name": settings.approver_name,
        "email": settings.approver_email,
        "phone": settings.approver_phone,
        "hours": settings.approver_hours,
        "email_domains": settings.allowed_email_domains,
    }


@router.post("/register", status_code=status.HTTP_202_ACCEPTED)
def register(payload: RegisterIn, request: Request, db: Session = Depends(get_db)) -> dict:
    hit_rate_limit(db, "register", client_ip(request), limit=10, window=timedelta(hours=1))
    if not email_domain_allowed(payload.email, settings.allowed_email_domains):
        raise HTTPException(422, "email_domain_not_allowed")
    problems = password_problems(payload.password, payload.email)
    if problems:
        raise HTTPException(422, "Kata sandi belum memenuhi syarat")
    exists = db.scalar(select(User.id).where(User.email == payload.email))
    if exists is None:
        db.add(
            User(
                email=payload.email,
                full_name=payload.full_name,
                unit=payload.unit,
                password_hash=hash_password(payload.password),
                role="viewer",
                status="pending",
            )
        )
        db.commit()
    # Respons sama baik email sudah ada maupun belum (tidak membocorkan akun terdaftar).
    return {"detail": "Permohonan diterima"}


@router.post("/login")
def login(
    payload: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)
) -> UserOut:
    hit_rate_limit(db, "login", client_ip(request), limit=30, window=timedelta(minutes=15))
    email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    now = utcnow()

    if user and user.locked_until and as_utc(user.locked_until) > now:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Akun terkunci sementara")

    if not verify_password(payload.password, user.password_hash if user else None):
        if user:
            user.failed_logins += 1
            if user.failed_logins >= MAX_FAILED:
                user.locked_until = now + LOCK_FOR
                user.failed_logins = 0
            db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email atau kata sandi salah")

    # Kata sandi benar: baru sekarang status akun diungkap.
    if user.status == "pending":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "account_pending")
    if user.status != "active":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "account_disabled")

    user.failed_logins = 0
    user.locked_until = None
    token = new_token()
    db.add(AuthSession(token_hash=hash_token(token), user_id=user.id))
    db.commit()
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(ABSOLUTE_TIMEOUT.total_seconds()),
        httponly=True,
        secure=_secure,
        samesite="strict",
        path="/",
    )
    _set_csrf(response)
    return UserOut.model_validate(user)


@router.get("/me")
def me(user: User = Depends(current_user)) -> UserOut:
    return UserOut.model_validate(user)


@router.post("/logout", status_code=204)
def logout(
    response: Response,
    db: Session = Depends(get_db),
    token: str | None = Cookie(default=None, alias=SESSION_COOKIE),
) -> None:
    if token:
        db.execute(delete(AuthSession).where(AuthSession.token_hash == hash_token(token)))
        db.commit()
    response.delete_cookie(SESSION_COOKIE, path="/")
