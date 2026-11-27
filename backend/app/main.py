from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from app.routers import root
from app.routers import tasks
from app.routers import auth
from fastapi.middleware.cors import CORSMiddleware
from app.core.middleware import RequestLoggingMiddleware, RateLimitMiddleware, AuthLoggingMiddleware
from app.routers import admin
from app.routers import projects
from app.core.websocket import manager
import os
from datetime import datetime

def log_to_file(message: str, level: str = "INFO"):

    log_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), "app.log")

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = f"{timestamp} - {level} - {message}\n"

    with open(log_file, "a", encoding="utf-8") as f:
        f.write(log_entry)

log_to_file("TaskFlow backend starting up successfully.")
log_to_file("Health check and WebSocket manager initialized.")

app = FastAPI()

app.add_middleware(AuthLoggingMiddleware)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(RateLimitMiddleware, max_requests=100, window_seconds=60)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(root.router)
app.include_router(tasks.router, prefix="/api/v1/tasks", tags=["tasks"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(admin.router, prefix="/api/v1", tags=["admin"])
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])


@app.websocket("/ws/tasks")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:

            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
