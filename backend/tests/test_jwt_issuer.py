from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.testclient import TestClient
from app.core import security
from app.core.config import settings
from app.main import app


SUBJECT = "00000000-0000-4000-8000-000000000002"


def token(issuer, **claims):
    payload = {
        "sub": SUBJECT,
        "aud": "authenticated",
        "iss": issuer,
        "role": "authenticated",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        **claims,
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm="HS256")


def unavailable_jwks():
    raise jwt.InvalidTokenError("offline JWKS")


def test_fallback_rejects_another_project_issuer(monkeypatch):
    monkeypatch.setattr(security, "get_jwks_client", unavailable_jwks)
    with pytest.raises(HTTPException) as error:
        security.get_current_user(HTTPAuthorizationCredentials(scheme="Bearer", credentials=token("https://other.invalid/auth/v1")))
    assert error.value.status_code == 401


def test_fallback_accepts_the_configured_offline_issuer(monkeypatch):
    monkeypatch.setattr(security, "get_jwks_client", unavailable_jwks)
    user = security.get_current_user(HTTPAuthorizationCredentials(scheme="Bearer", credentials=token(security.ISSUER)))
    assert user["sub"] == SUBJECT


@pytest.mark.parametrize("claims", [
    {"role": "service_role"}, {"role": "anon"}, {"sub": "machine-identity"},
    {"aud": "machine"}, {"exp": 1},
])
def test_customer_endpoint_requires_current_human_supabase_token(claims):
    result = TestClient(app).get("/me", headers={"Authorization": f"Bearer {token(security.ISSUER, **claims)}"})
    assert result.status_code == 401


def test_customer_endpoint_rejects_supabase_service_key():
    result = TestClient(app).get("/me", headers={"Authorization": f"Bearer {settings.supabase_service_role_key}"})
    assert result.status_code == 401


def test_customer_endpoint_keeps_valid_learner_identity():
    result = TestClient(app).get("/me", headers={"Authorization": f"Bearer {token(security.ISSUER)}"})
    assert result.status_code == 200
    assert result.json()["user_id"] == SUBJECT
