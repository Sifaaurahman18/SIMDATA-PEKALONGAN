from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.api.deps import csrf_protect, require_admin
from app.db.session import get_db
from app.models import AuthSession, User
from app.schemas.auth import ApproveIn, PendingUserOut

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(csrf_protect), Depends(require_admin)],
)


@router.get("/users")
def list_users(status: str = "pending", db: Session = Depends(get_db)) -> list[PendingUserOut]:
    rows = db.scalars(select(User).where(User.status == status).order_by(User.created_at)).all()
    return [PendingUserOut.model_validate(r) for r in rows]


def _get(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(404, "Pengguna tidak ditemukan")
    return user


@router.post("/users/{user_id}/approve", status_code=204)
def approve(
    user_id: int, payload: ApproveIn | None = None, db: Session = Depends(get_db)
) -> None:
    user = _get(db, user_id)
    user.status = "active"
    user.role = (payload or ApproveIn()).role
    db.commit()


@router.post("/users/{user_id}/disable", status_code=204)
def disable(user_id: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)) -> None:
    user = _get(db, user_id)
    if user.id == admin.id:
        raise HTTPException(400, "Tidak dapat menonaktifkan akun sendiri")
    user.status = "disabled"
    db.execute(delete(AuthSession).where(AuthSession.user_id == user.id))
    db.commit()
