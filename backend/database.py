"""
Database Connection & Session Management for Sentinel-X
Supports PostgreSQL via DATABASE_URL with automatic SQLite fallback for air-gapped workstations.
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, scoped_session

# Default to SQLite local file for zero-config air-gapped environments, or PostgreSQL if configured
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./sentinel_x.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False,
    pool_pre_ping=True
)

SessionLocal = scoped_session(
    sessionmaker(autocommit=False, autoflush=False, bind=engine)
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    import backend.db_models  # Ensure all models are registered
    Base.metadata.create_all(bind=engine)
