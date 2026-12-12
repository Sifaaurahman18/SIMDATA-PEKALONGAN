import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.db.session import Base, get_db
from app.main import app
from app.models import User
from app.core.security import hash_password

PW = "Sandi-Kuat-2026!"


@pytest.fixture()
def client(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, expire_on_commit=False)

    def override():
        with Session() as db:
            yield db

    app.dependency_overrides[get_db] = override
    monkeypatch.setattr(settings, "allowed_email_domains", "dinas.go.id")
    with TestClient(app) as c:
        c.session_factory = Session
        c.get("/auth/csrf")
        c.headers["X-CSRF-Token"] = c.cookies["simdata_csrf"]
        yield c
    app.dependency_overrides.clear()


def login(c, email, pw=PW):
    r = c.post("/auth/login", json={"email": email, "password": pw})
    if "simdata_csrf" in c.cookies:  # frontend selalu membaca cookie terbaru
        c.headers["X-CSRF-Token"] = c.cookies["simdata_csrf"]
    return r


def reg(c, email="budi@dinas.go.id", pw=PW):
    return c.post(
        "/auth/register",
        json={"full_name": "Budi", "email": email, "unit": "Bappeda", "password": pw},
    )


def test_csrf_required(client):
    del client.headers["X-CSRF-Token"]
    assert reg(client).status_code == 403


def test_register_then_pending_cannot_login_until_approved(client):
    assert reg(client).status_code == 202
    r = login(client, "budi@dinas.go.id", PW)
    assert r.status_code == 403
    with client.session_factory() as db:
        u = db.query(User).one()
        assert u.status == "pending" and u.role == "viewer"
        u.status = "active"
        db.commit()
    r = login(client, "budi@dinas.go.id", PW)
    assert r.status_code == 200 and r.json()["role"] == "viewer"
    assert client.get("/auth/me").json()["email"] == "budi@dinas.go.id"
    assert client.post("/auth/logout").status_code == 204
    assert client.get("/auth/me").status_code == 401


def test_duplicate_register_same_response_and_weak_password(client):
    assert reg(client).status_code == 202
    assert reg(client).status_code == 202
    assert reg(client, email="x@dinas.go.id", pw="lemah").status_code == 422


def test_wrong_password_and_lockout(client):
    reg(client)
    for _ in range(5):
        r = login(client, "budi@dinas.go.id", "salah")
        assert r.status_code == 401
    r = login(client, "budi@dinas.go.id", PW)
    assert r.status_code == 429


def test_admin_approves(client):
    with client.session_factory() as db:
        db.add(User(email="a@x.go.id", full_name="A", unit="Kominfo",
                    password_hash=hash_password(PW), role="admin", status="active"))
        db.commit()
    reg(client)
    assert login(client, "a@x.go.id", PW).status_code == 200
    users = client.get("/admin/users").json()
    assert [u["email"] for u in users] == ["budi@dinas.go.id"]
    assert client.post(
        f"/admin/users/{users[0]['id']}/approve", json={"role": "pengelola"}
    ).status_code == 204
    client.post("/auth/logout")
    assert login(client, "budi@dinas.go.id").status_code == 200
    assert client.get("/admin/users").status_code == 403


def test_approved_role_is_pengelola(client):
    with client.session_factory() as db:
        db.add(User(email="a@x.go.id", full_name="A", unit="Kominfo",
                    password_hash=hash_password(PW), role="admin", status="active"))
        db.commit()
    reg(client)
    login(client, "a@x.go.id")
    uid = client.get("/admin/users").json()[0]["id"]
    assert client.post(f"/admin/users/{uid}/approve", json={"role": "admin"}).status_code == 422
    client.post(f"/admin/users/{uid}/approve", json={"role": "pengelola"})
    client.post("/auth/logout")
    assert login(client, "budi@dinas.go.id").json()["role"] == "pengelola"


@pytest.mark.parametrize(
    "email", ["x@tuhan.com", "x@gmail.com", "x@dinas.go.id.palsu.com", "x@palsudinas.go.id"]
)
def test_register_rejects_outside_domain(client, email):
    r = reg(client, email=email)
    assert r.status_code == 422 and r.json()["detail"] == "email_domain_not_allowed"


def test_register_accepts_subdomain(client):
    assert reg(client, email="x@kes.dinas.go.id").status_code == 202
