"""
Centralized configuration for the ErrandX platform
"""

import os
from pydantic import BaseSettings

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql://errandx_user:Animal123@localhost:5432/errandx"
    )

    # JWT Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-here-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Default location search radius (in KM)
    DEFAULT_SEARCH_RADIUS_KM: float = 10.0

    # Other app-level configurations can go here later

settings = Settings()
