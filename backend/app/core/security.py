from functools import lru_cache
from hmac import compare_digest
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

from app.core.config import settings


security = HTTPBearer(auto_error=False)

ISSUER = f"{settings.supabase_url.rstrip('/')}/auth/v1"
JWKS_URL = f"{ISSUER}/.well-known/jwks.json"


@lru_cache
def get_jwks_client() -> PyJWKClient:
    return PyJWKClient(JWKS_URL)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> dict:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not credentials:
        raise unauthorized
    token = credentials.credentials
    if compare_digest(token.encode(), settings.supabase_service_role_key.encode()):
        raise unauthorized

    try:
        algorithm = jwt.get_unverified_header(token).get("alg")
        if algorithm == "HS256":
            key = settings.supabase_jwt_secret
        elif algorithm in {"ES256", "RS256"}:
            key = get_jwks_client().get_signing_key_from_jwt(token).key
        else:
            raise unauthorized

        payload = jwt.decode(
            token,
            key,
            algorithms=[algorithm],
            audience="authenticated",
            issuer=ISSUER,
            options={"require": ["exp", "sub", "role"]},
        )
        UUID(payload["sub"])
        if payload["role"] != "authenticated":
            raise unauthorized
        return payload
    except (jwt.PyJWTError, ValueError, TypeError, AttributeError) as exc:
        raise unauthorized from exc


def require_admin(user: dict = Depends(get_current_user)) -> str:
    from app.core.supabase import supabase

    user_id = user["sub"]
    if user.get("is_anonymous") is True:
        raise HTTPException(status_code=403, detail="Admin privileges required to access this resource.")

    try:
        result = supabase.table("profiles").select("role").eq("id", user_id).execute()
        if not getattr(result, "error", None) and len(result.data) == 1 and result.data[0].get("role") == "admin":
            return user_id
    except Exception:
        # An unavailable or malformed profile result grants no access.
        pass

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Admin privileges required to access this resource.",
    )
