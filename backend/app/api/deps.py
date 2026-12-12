from datetime import timedelta

from fastapi import Cookie, Depends, HTTPException, Request, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.core.security import hash_token, tokens_equal
from app.db.session import get_db
from app.models import AuthSession, RateLimitHit, User
from app.models.user import as_utc, utcnow

SESSION_COOKIE = "simdata_session"
CSRF_COOKIE = "simdata_csrf"
IDLE_TIMEOUT = timedelta(minutes=30)
ABSOLUTE_TIMEOUT = timedelta(hours=8)


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def hit_rate_limit(db: Session, kind: str, key: str, limit: int, window: timedelta) -> None:
    """Catat satu percobaan; tolak (429) bila sudah melewati batas dalam jendela waktu."""
    now = utcnow()
    since = now - window
    db.execute(delete(RateLimitHit).where(RateLimitHit.at < now - timedelta(days=1)))
    count = db.scalar(
        select(func.count())
        .select_from(RateLimitHit)
        .where(RateLimitHit.kind == kind, RateLimitHit.key == key, RateLimitHit.at >= since)
    )
    if (count or 0) >= limit:
        db.commit()
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Terlalu banyak percobaan")
    db.add(RateLimitHit(kind=kind, key=key, at=now))
    db.commit()


def current_user(
    request: Request,
    db: Session = Depends(get_db),
    token: str | None = Cookie(default=None, alias=SESSION_COOKIE),
) -> User:
    unauthorized = HTTPException(status.HTTP_401_UNAUTHORIZED, "Belum masuk")
    if not token:
        raise unauthorized
    session = db.scalar(select(AuthSession).where(AuthSession.token_hash == hash_token(token)))
    if session is None:
        raise unauthorized
    now = utcnow()
    expired = (
        now - as_utc(session.last_seen_at) > IDLE_TIMEOUT
        or now - as_utc(session.created_at) > ABSOLUTE_TIMEOUT
    )
    user = db.get(User, session.user_id)
    if expired or user is None or user.status != "active":
        db.delete(session)
        db.commit()
        raise unauthorized
    session.last_seen_at = now
    db.commit()
    return user


def require_admin(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Khusus Admin")
    return user


async def csrf_protect(request: Request) -> None:
    """Double-submit cookie: semua permintaan non-GET harus membawa header yang sama dengan cookie."""
    if request.method in {"GET", "HEAD", "OPTIONS"}:
        return
    cookie = request.cookies.get(CSRF_COOKIE)
    header = request.headers.get("X-CSRF-Token")
    if not cookie or not header or not tokens_equal(cookie, header):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Token CSRF tidak valid")
