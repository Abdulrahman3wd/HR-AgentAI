"""
admin_chat_logs_routes.py
===========================
Admin-only endpoint to view the full chat audit log (all users),
optionally filtered by a specific employee.
Protected by require_admin (JWT with role == "admin").
"""

from fastapi import APIRouter, Depends
from app.auth import require_admin
from app.models import ChatLogListResponse
from app.database import get_chat_logs

router = APIRouter(prefix="/admin/chat-logs", tags=["Admin - Chat Logs"])


@router.get("", response_model=ChatLogListResponse, dependencies=[Depends(require_admin)])
def get_all_chat_logs(employee_id: str | None = None, limit: int = 100):
    logs = get_chat_logs(employee_id=employee_id, limit=limit)
    return ChatLogListResponse(logs=logs, total=len(logs))