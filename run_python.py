#!/usr/bin/env python3
"""
ErrandX Python FastAPI Application Runner
"""
import uvicorn
from app.main import app

if __name__ == "__main__":
    print("🚀 Starting ErrandX Python-based Service Marketplace Platform...")
    print("🔧 Built with FastAPI, PostgreSQL, PostGIS, and Flutterwave payments")
    print("📍 Location: http://localhost:8000")
    print("📚 API Docs: http://localhost:8000/docs")
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=["app"],
        log_level="info"
    )