from sqlalchemy import create_engine
import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Get connection URL (same as in your .env)
DB_URL = os.getenv("DATABASE_URL") or "postgresql://errandx_user:Animal123@localhost:5432/errandx"

try:
    engine = create_engine(DB_URL)
    with engine.connect() as conn:
        print("✅ Connection successful!")
        # Test PostGIS functionality
        from sqlalchemy import text
        result = conn.execute(text("SELECT PostGIS_version()"))
        print("PostGIS version:", result.fetchone()[0])
except Exception as e:
    print(f"❌ Connection failed: {e}")