"""
Local Authentication & Role-Based Access Control (RBAC) for Sentinel-X
NCIIPC Supervisory Assessment of Critical Sector Entities
Air-gapped security:
- Local password hashing with cryptographic salt
- Session token generation and validation
- Pre-configured supervisory roles: ADMIN, LEAD_EXAMINER, ANALYST, AUDITOR
- Security event audit logging
"""

import os
import secrets
import hashlib
import datetime
from typing import Dict, Any, List, Optional
from fastapi import Header, HTTPException, Depends
from pydantic import BaseModel

class UserRole(str):
    ADMIN = "ADMIN"
    LEAD_EXAMINER = "LEAD_EXAMINER"
    ANALYST = "ANALYST"
    AUDITOR = "AUDITOR"

class UserRecord(BaseModel):
    username: str
    role: str
    full_name: str
    password_hash: str
    salt: str
    created_at: str

# Default local accounts for air-gapped deployment
DEFAULT_USERS: Dict[str, Dict[str, Any]] = {}

def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 600_000).hex()

def _init_default_users():
    users_meta = [
        ("lead_examiner", UserRole.LEAD_EXAMINER, "NCIIPC Lead Supervisory Examiner"),
        ("analyst_01", UserRole.ANALYST, "NCIIPC Technical Analyst 01"),
        ("auditor_01", UserRole.AUDITOR, "Supervisory Compliance Auditor"),
        ("admin", UserRole.ADMIN, "System Administrator")
    ]
    for uname, role, fname in users_meta:
        env_name = f"SATSA_PASSWORD_{uname.upper()}"
        pwd = os.environ.get(env_name)
        if not pwd:
            pwd = secrets.token_urlsafe(12)
            print(f"[SAT-SA] {env_name} not set. One-time password for {uname}: {pwd}")
        salt = secrets.token_hex(16)
        DEFAULT_USERS[uname] = {
            "username": uname,
            "role": role,
            "full_name": fname,
            "password_hash": _hash_password(pwd, salt),
            "salt": salt,
            "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }

_init_default_users()

# In-memory active session tokens: token -> {username, role, expires_at}
ACTIVE_SESSIONS: Dict[str, Dict[str, Any]] = {}

class AuthManager:
    @staticmethod
    def authenticate(username: str, password: str) -> Optional[Dict[str, Any]]:
        user = DEFAULT_USERS.get(username)
        if not user:
            return None
        computed = _hash_password(password, user["salt"])
        if computed == user["password_hash"]:
            # Generate session token
            token = secrets.token_urlsafe(32)
            expires = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=12)
            session_data = {
                "token": token,
                "username": user["username"],
                "role": user["role"],
                "full_name": user["full_name"],
                "expires_at": expires.isoformat()
            }
            ACTIVE_SESSIONS[token] = session_data
            return session_data
        return None

    @staticmethod
    def validate_session(token: str) -> Optional[Dict[str, Any]]:
        if not token or token not in ACTIVE_SESSIONS:
            return None
        session = ACTIVE_SESSIONS[token]
        # Check expiry
        exp = datetime.datetime.fromisoformat(session["expires_at"])
        if datetime.datetime.now(datetime.timezone.utc) > exp:
            del ACTIVE_SESSIONS[token]
            return None
        return session

    @staticmethod
    def logout(token: str):
        if token in ACTIVE_SESSIONS:
            del ACTIVE_SESSIONS[token]

def get_current_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    """Dependency for securing FastAPI endpoints."""
    token = (authorization or "").replace("Bearer ", "").strip()
    session = AuthManager.validate_session(token)
    if not session:
        raise HTTPException(status_code=401, detail="Login required")
    return session

def require_roles(allowed_roles: List[str]):
    def role_checker(user: Dict[str, Any] = Depends(get_current_user)):
        if user.get("role") not in allowed_roles and user.get("role") != UserRole.ADMIN:
            raise HTTPException(status_code=403, detail="Forbidden: Insufficient supervisory privileges")
        return user
    return role_checker
