"""Membuat / mengaktifkan akun Admin. Pemakaian:
    python scripts/create_admin.py email@instansi.go.id "Nama Lengkap"
Kata sandi diminta lewat prompt (tidak tampil), atau dari env ADMIN_PASSWORD.
"""

import getpass
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from sqlalchemy import select  # noqa: E402

from app.core.security import hash_password, password_problems  # noqa: E402
from app.db.session import SessionLocal, init_db  # noqa: E402
from app.models import User  # noqa: E402


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    email = sys.argv[1].strip().lower()
    name = sys.argv[2] if len(sys.argv) > 2 else "Admin Diskominfo"
    password = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Kata sandi Admin: ")
    problems = password_problems(password, email)
    if problems:
        sys.exit("Kata sandi belum memenuhi syarat: " + ", ".join(problems))
    init_db()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(email=email, full_name=name, unit="Diskominfo", password_hash="")
            db.add(user)
        user.password_hash = hash_password(password)
        user.role, user.status = "admin", "active"
        user.failed_logins, user.locked_until = 0, None
        db.commit()
    print(f"Admin siap: {email}")


if __name__ == "__main__":
    main()
