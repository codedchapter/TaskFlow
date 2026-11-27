from fastapi import APIRouter
from sqlalchemy import text
from app.core.database import engine
from app.core.websocket import manager
import time
from datetime import datetime

router = APIRouter()

# Track when the server started
START_TIME = time.time()

@router.get("/health")
async def health_check():
    """
    Health check endpoint for monitoring.
    External tools ping this every 30 seconds to ensure the app is alive.
    """

    # Check database connection
    db_status = "disconnected"
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    # Calculate uptime
    uptime_seconds = int(time.time() - START_TIME)

    return {
        "status": "healthy" if db_status == "connected" else "unhealthy",
        "database": db_status,
        "active_websocket_connections": len(manager.active_connections),
        "uptime_seconds": uptime_seconds,
        "timestamp": datetime.now().isoformat()
    }
