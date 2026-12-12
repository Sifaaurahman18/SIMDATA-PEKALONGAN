import hashlib
import hmac
import re
import secrets

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

_hasher = PasswordHasher()  # Argon2id

# Hash tiruan agar waktu respons sama untuk email yang tidak ada.
_DUMMY_HASH = _hasher.hash("tidak-pernah-dipakai")

_COMMON = {
    "password1234!", "kata sandi123!", "katasandi123!", "admin1234567!",
    "qwerty123456!", "password123!", "passw0rd1234!", "welcome12345!",
    "pekalongan123!", "simdata12345!",
}  # fmt: skip

PASSWORD_MIN_LENGTH = 12


def password_problems(password: str, email: str = "") -> list[str]:
    problems: list[str] = []
    if len(password) < PASSWORD_MIN_LENGTH:
        problems.append(f"Minimal {PASSWORD_MIN_LENGTH} karakter")
    if len(password) > 128:
        problems.append("Maksimal 128 karakter")
    if not re.search(r"[a-z]", password):
        problems.append("Huruf kecil")
    if not re.search(r"[A-Z]", password):
        problems.append("Huruf besar")
    if not re.search(r"\d", password):
        problems.append("Angka")
    if not re.search(r"[^A-Za-z0-9]", password):
        problems.append("Simbol")
    if password.lower() in _COMMON:
        problems.append("Terlalu umum")
    local = email.split("@")[0].lower()
    if len(local) >= 4 and local in password.lower():
        problems.append("Jangan memuat bagian email")
    return problems


def email_domain_allowed(email: str, allowed: str) -> bool:
    """Cocok persis atau subdomain; 'pekalongankab.go.id.palsu.com' tidak lolos."""
    domain = email.rsplit("@", 1)[-1].lower()
    for entry in allowed.split(","):
        entry = entry.strip().lower().lstrip("@")
        if entry and (domain == entry or domain.endswith("." + entry)):
            return True
    return False


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    try:
        return _hasher.verify(password_hash or _DUMMY_HASH, password) and password_hash is not None
    except (VerificationError, InvalidHashError):
        return False


def new_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def tokens_equal(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())
