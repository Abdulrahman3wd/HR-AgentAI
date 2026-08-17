"""
admin_stats_routes.py
=======================
Admin-only endpoint providing a summary of system activity:
user counts, leave request breakdown, chat usage, and top users.
"""

from fastapi import APIRouter, Depends

from app.auth import require_admin
from app.models import DashboardStatsResponse
from app.database import get_dashboard_stats

router = APIRouter(prefix="/admin/stats", tags=["Admin - Stats"])


@router.get("", response_model=DashboardStatsResponse, dependencies=[Depends(require_admin)])
def get_stats():
    return get_dashboard_stats()