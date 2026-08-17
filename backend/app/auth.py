"""
auth.py
=======
FastAPI dependencies for authentication/authorization, built on JWT.

- get_current_user: validates the token, returns {"employee_id", "role"}.
  Any logged-in user (admin or employee) satisfies this.
- require_admin: builds on get_current_user, additionally requires
  role == "admin".
"""

from fastapi import Header, HTTPException, Depends
from app.security import decode_access_token


def get_current_user(authorization: str = Header(...)) -> dict:
    """
    Expects header: Authorization: Bearer <token>
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.removeprefix("Bearer ").strip()
    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return {"employee_id": payload["sub"], "role": payload["role"]}


def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return current_user