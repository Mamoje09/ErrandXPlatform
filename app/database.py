"""
Database configuration with PostgreSQL and PostGIS support
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Database URL from environment variable
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/errandx")

# Create engine with PostGIS support
engine = create_engine(
    DATABASE_URL,
    echo=True,  # Set to False in production
    poolclass=StaticPool,
    connect_args={
        "check_same_thread": False,
    } if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """Database dependency"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()