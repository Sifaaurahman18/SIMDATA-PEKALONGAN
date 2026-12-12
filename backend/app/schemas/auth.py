from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    unit: str = Field(min_length=2, max_length=120)
    password: str = Field(max_length=128)

    @field_validator("full_name", "unit")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("email")
    @classmethod
    def _lower(cls, v: str) -> str:
        return v.lower()


class LoginIn(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    unit: str
    role: Literal["admin", "pengelola", "viewer"]

    model_config = {"from_attributes": True}


class PendingUserOut(UserOut):
    status: str


class ApproveIn(BaseModel):
    """Peran awal saat Admin menyetujui. Admin hanya dibuat lewat skrip, bukan lewat persetujuan."""

    role: Literal["viewer", "pengelola"] = "viewer"
