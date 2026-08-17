"""
database.py
===========
All interactions with the SQLite database (users: both employees and admins).
"""

import sqlite3
from app.config import HR_DB_FILE


def _get_connection():
    conn = sqlite3.connect(HR_DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def get_user_by_id(employee_id: str) -> dict | None:
    """Returns full user record including password_hash (internal use, e.g. login)."""
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT employee_id, full_name, department, role, password_hash, "
        "annual_leave_balance, sick_leave_balance "
        "FROM users WHERE employee_id = ?",
        (employee_id,),
    )
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def get_user_public_data(employee_id: str) -> dict | None:
    """Returns user data WITHOUT the password hash (safe to send to clients)."""
    user = get_user_by_id(employee_id)
    if not user:
        return None
    user.pop("password_hash", None)
    return user


def list_users() -> list[dict]:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT employee_id, full_name, department, role, "
        "annual_leave_balance, sick_leave_balance FROM users ORDER BY employee_id"
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def create_user(
    employee_id: str,
    full_name: str,
    department: str,
    password_hash: str,
    role: str,
    annual_leave_balance: int,
    sick_leave_balance: int,
) -> dict:
    conn = _get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT 1 FROM users WHERE employee_id = ?", (employee_id,))
    if cursor.fetchone():
        conn.close()
        raise ValueError(f"User ID '{employee_id}' already exists")

    cursor.execute(
        "INSERT INTO users "
        "(employee_id, full_name, department, password_hash, role, annual_leave_balance, sick_leave_balance) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (employee_id, full_name, department, password_hash, role, annual_leave_balance, sick_leave_balance),
    )
    conn.commit()
    conn.close()

    return get_user_public_data(employee_id)


def update_user(employee_id: str, updates: dict) -> dict | None:
    """
    Partially updates a user. `updates` may include: full_name, department,
    role, annual_leave_balance, sick_leave_balance, password_hash.
    """
    allowed_fields = {
        "full_name", "department", "role",
        "annual_leave_balance", "sick_leave_balance", "password_hash",
    }
    fields_to_update = {k: v for k, v in updates.items() if k in allowed_fields and v is not None}

    if not fields_to_update:
        return get_user_public_data(employee_id)

    conn = _get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT 1 FROM users WHERE employee_id = ?", (employee_id,))
    if not cursor.fetchone():
        conn.close()
        return None

    set_clause = ", ".join(f"{field} = ?" for field in fields_to_update)
    values = list(fields_to_update.values()) + [employee_id]

    cursor.execute(f"UPDATE users SET {set_clause} WHERE employee_id = ?", values)
    conn.commit()
    conn.close()

    return get_user_public_data(employee_id)


def delete_user(employee_id: str) -> bool:
    conn = _get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT 1 FROM users WHERE employee_id = ?", (employee_id,))
    if not cursor.fetchone():
        conn.close()
        return False

    cursor.execute("DELETE FROM users WHERE employee_id = ?", (employee_id,))
    conn.commit()
    conn.close()
    return True

    # ---------- Chat Logs ----------
def log_chat_interaction(
    employee_id: str,
    question: str,
    answer: str,
    source_type: str,
    sources: list[str],
) -> None:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO chat_logs (employee_id, question, answer, source_type, sources, created_at) "
        "VALUES (?, ?, ?, ?, ?, datetime('now'))",
        (employee_id, question, answer, source_type, ",".join(sources)),
    )
    conn.commit()
    conn.close()


def get_chat_logs(employee_id: str | None = None, limit: int = 100) -> list[dict]:
    """
    Returns chat logs, most recent first.
    If employee_id is provided, filters to that user's logs only.
    """
    conn = _get_connection()
    cursor = conn.cursor()

    if employee_id:
        cursor.execute(
            "SELECT id, employee_id, question, answer, source_type, sources, created_at "
            "FROM chat_logs WHERE employee_id = ? ORDER BY created_at DESC LIMIT ?",
            (employee_id, limit),
        )
    else:
        cursor.execute(
            "SELECT id, employee_id, question, answer, source_type, sources, created_at "
            "FROM chat_logs ORDER BY created_at DESC LIMIT ?",
            (limit,),
        )

    rows = cursor.fetchall()
    conn.close()

    logs = []
    for row in rows:
        log = dict(row)
        log["sources"] = log["sources"].split(",") if log["sources"] else []
        logs.append(log)

    return logs


# ---------- Leave Requests ----------
def create_leave_request(
    employee_id: str,
    start_date: str,
    end_date: str,
    days_count: int,
    reason: str | None,
) -> dict:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO leave_requests "
        "(employee_id, start_date, end_date, days_count, reason, status, created_at) "
        "VALUES (?, ?, ?, ?, ?, 'pending', datetime('now'))",
        (employee_id, start_date, end_date, days_count, reason),
    )
    request_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return get_leave_request_by_id(request_id)

def get_leave_request_by_id(request_id: int) -> dict | None:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM leave_requests WHERE id = ?", (request_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def get_leave_requests(employee_id: str | None = None, status: str | None = None) -> list[dict]:
    conn = _get_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM leave_requests WHERE 1=1"
    params = []

    if employee_id:
        query += " AND employee_id = ?"
        params.append(employee_id)

    if status:
        query += " AND status = ?"
        params.append(status)

    query += " ORDER BY created_at DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def update_leave_request_status(
    request_id: int,
    new_status: str,
    reviewed_by: str,
) -> dict | None:
    conn = _get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM leave_requests WHERE id = ?", (request_id,))
    request_row = cursor.fetchone()
    if not request_row:
        conn.close()
        return None

    request = dict(request_row)

    if request["status"] != "pending":
        conn.close()
        raise ValueError(f"Leave request is already '{request['status']}' and cannot be changed")

    cursor.execute(
        "UPDATE leave_requests SET status = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?",
        (new_status, reviewed_by, request_id),
    )

    # If approved, deduct the days from the employee's annual leave balance
    if new_status == "approved":
        cursor.execute(
            "UPDATE users SET annual_leave_balance = annual_leave_balance - ? WHERE employee_id = ?",
            (request["days_count"], request["employee_id"]),
        )

    conn.commit()
    conn.close()

    # Generate a notification for the employee about this decision
    if new_status == "approved":
        message = (
            f"تمت الموافقة على طلب إجازتك من {request['start_date']} إلى {request['end_date']} "
            f"({request['days_count']} يوم)."
        )
    else:
        message = (
            f"تم رفض طلب إجازتك من {request['start_date']} إلى {request['end_date']}."
        )
    create_notification(request["employee_id"], message)

    return get_leave_request_by_id(request_id)

    
# ---------- Dashboard Stats ----------
def get_dashboard_stats() -> dict:
    conn = _get_connection()
    cursor = conn.cursor()

    # Users breakdown
    cursor.execute("SELECT COUNT(*) as count FROM users WHERE role = 'employee'")
    employee_count = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM users WHERE role = 'admin'")
    admin_count = cursor.fetchone()["count"]

    # Leave requests breakdown
    cursor.execute("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'pending'")
    pending_leaves = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'approved'")
    approved_leaves = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'rejected'")
    rejected_leaves = cursor.fetchone()["count"]

    # Chat stats
    cursor.execute("SELECT COUNT(*) as count FROM chat_logs")
    total_questions = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM chat_logs WHERE source_type = 'policy'")
    policy_questions = cursor.fetchone()["count"]

    cursor.execute("SELECT COUNT(*) as count FROM chat_logs WHERE source_type = 'personal'")
    personal_questions = cursor.fetchone()["count"]

    # Top 5 most active employees (by question count)
    cursor.execute("""
        SELECT employee_id, COUNT(*) as question_count
        FROM chat_logs
        GROUP BY employee_id
        ORDER BY question_count DESC
        LIMIT 5
    """)
    top_users_rows = cursor.fetchall()
    top_users = [{"employee_id": row["employee_id"], "question_count": row["question_count"]} for row in top_users_rows]

    conn.close()

    return {
        "employee_count": employee_count,
        "admin_count": admin_count,
        "total_users": employee_count + admin_count,
        "pending_leaves": pending_leaves,
        "approved_leaves": approved_leaves,
        "rejected_leaves": rejected_leaves,
        "total_leave_requests": pending_leaves + approved_leaves + rejected_leaves,
        "total_questions": total_questions,
        "policy_questions": policy_questions,
        "personal_questions": personal_questions,
        "top_users": top_users,
    }

# ---------- Notifications ----------
def create_notification(employee_id: str, message: str) -> None:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO notifications (employee_id, message, is_read, created_at) "
        "VALUES (?, ?, 0, datetime('now'))",
        (employee_id, message),
    )
    conn.commit()
    conn.close()


def get_notifications(employee_id: str, limit: int = 50) -> list[dict]:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, employee_id, message, is_read, created_at "
        "FROM notifications WHERE employee_id = ? ORDER BY created_at DESC LIMIT ?",
        (employee_id, limit),
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_unread_notification_count(employee_id: str) -> int:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT COUNT(*) as count FROM notifications WHERE employee_id = ? AND is_read = 0",
        (employee_id,),
    )
    count = cursor.fetchone()["count"]
    conn.close()
    return count


def mark_notification_as_read(notification_id: int, employee_id: str) -> bool:
    """Only marks the notification as read if it belongs to the given employee."""
    conn = _get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT 1 FROM notifications WHERE id = ? AND employee_id = ?",
        (notification_id, employee_id),
    )
    if not cursor.fetchone():
        conn.close()
        return False

    cursor.execute("UPDATE notifications SET is_read = 1 WHERE id = ?", (notification_id,))
    conn.commit()
    conn.close()
    return True


def mark_all_notifications_as_read(employee_id: str) -> None:
    conn = _get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE notifications SET is_read = 1 WHERE employee_id = ? AND is_read = 0",
        (employee_id,),
    )
    conn.commit()
    conn.close()