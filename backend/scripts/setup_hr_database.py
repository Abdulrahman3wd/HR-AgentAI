"""
setup_hr_database.py
=====================
Creates the `users`, `chat_logs`, `leave_requests`, and `notifications`
tables, and seeds `users` with sample data.

Run once (or whenever you want to reset sample user data) with:
    python scripts/setup_hr_database.py
"""

import sqlite3
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

from app.config import HR_DB_FILE
from app.security import hash_password


def main():
    conn = sqlite3.connect(HR_DB_FILE)
    cursor = conn.cursor()

    cursor.execute("DROP TABLE IF EXISTS users")
    cursor.execute("DROP TABLE IF EXISTS employees")  # remove old table if present

    cursor.execute("""
        CREATE TABLE users (
            employee_id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL,
            department TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'employee')),
            annual_leave_balance INTEGER NOT NULL DEFAULT 21,
            sick_leave_balance INTEGER NOT NULL DEFAULT 7
        )
    """)

    # chat_logs, leave_requests, and notifications are NOT dropped on reset,
    # so history survives re-seeding the users table.
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            source_type TEXT NOT NULL,
            sources TEXT,
            created_at TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS leave_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            days_count INTEGER NOT NULL,
            reason TEXT,
            status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
            created_at TEXT NOT NULL,
            reviewed_by TEXT,
            reviewed_at TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            message TEXT NOT NULL,
            is_read INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)

    sample_users = [
        ("EMP001", "Ahmed Mostafa", "Engineering", "pass123",  "employee", 14, 5),
        ("EMP002", "Sara Youssef",  "Marketing",   "pass123",  "employee", 21, 7),
        ("EMP003", "Mona Adel",     "HR",          "pass123",  "employee", 9,  3),
        ("ADMIN1", "System Admin",  "IT",          "admin123", "admin",    21, 7),
    ]

    for employee_id, full_name, department, plain_password, role, annual, sick in sample_users:
        password_hash = hash_password(plain_password)
        cursor.execute(
            "INSERT INTO users "
            "(employee_id, full_name, department, password_hash, role, annual_leave_balance, sick_leave_balance) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (employee_id, full_name, department, password_hash, role, annual, sick),
        )

    conn.commit()
    conn.close()

    print(f"[DONE] Database ready at: {HR_DB_FILE}")
    print("[INFO] Sample accounts:")
    print("       EMP001 / pass123  (employee)")
    print("       EMP002 / pass123  (employee)")
    print("       EMP003 / pass123  (employee)")
    print("       ADMIN1 / admin123 (admin)")


if __name__ == "__main__":
    main()