"""
auth_routes.py
==============
Login and self-service account endpoints.
Returns a JWT access token containing the user's role.

The /login endpoint is rate-limited to slow down brute-force password
guessing attempts.
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from app.models import (
    LoginRequest,
    LoginResponse,
    CurrentUserResponse,
    ChangePasswordRequest,
)
from app.database import get_user_by_id, update_user
from app.security import verify_password, hash_password, create_access_token
from app.auth import get_current_user
from app.rate_limiter import limiter

router = APIRouter(tags=["Auth"])


@router.post("/login", response_model=LoginResponse)
@limiter.limit("5/minute")
def login(request: Request, login_data: LoginRequest):
    employee_id = login_data.employee_id.strip().upper()
    user = get_user_by_id(employee_id)

    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid employee ID or password")

    token = create_access_token(subject=employee_id, role=user["role"])

    return LoginResponse(
        access_token=token,
        employee_id=employee_id,
        full_name=user["full_name"],
        department=user["department"],
        role=user["role"],
    )


@router.get("/me", response_model=CurrentUserResponse)
def get_my_profile(current_user: dict = Depends(get_current_user)):
    """Returns the profile of whoever is currently logged in (admin or employee)."""
    user = get_user_by_id(current_user["employee_id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return CurrentUserResponse(
        employee_id=user["employee_id"],
        full_name=user["full_name"],
        department=user["department"],
        role=user["role"],
        annual_leave_balance=user["annual_leave_balance"],
        sick_leave_balance=user["sick_leave_balance"],
    )


@router.put("/me/password")
def change_my_password(
    request: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Lets the currently logged-in user (employee or admin) change their OWN
    password only. No other field can be modified through this endpoint —
    that intentionally limits self-service to password changes alone.
    """
    employee_id = current_user["employee_id"]
    user = get_user_by_id(employee_id)

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(request.current_password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    if len(request.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters long")

    update_user(employee_id, {"password_hash": hash_password(request.new_password)})

    return {"message": "Password changed successfully"}