from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

from app import config
from app.database import db_manager
from app.utils.logger import logger
from app.routers import auth, sessions, chat

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing Python FastAPI server...")
    await db_manager.connect()
    yield
    logger.info("Shutting down Python FastAPI server...")

app = FastAPI(
    title="Aura AI Chatbot API",
    version="0.2.0",
    description="Backend AI chatbot API built with Python FastAPI and MongoDB.",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Error: {exc}")
    return JSONResponse(
        status_code=500,
        content={"message": str(exc) or "Internal server error"}
    )

# Include API Routers
app.include_router(auth.router)
app.include_router(sessions.router)
app.include_router(chat.router)

# Health Check Endpoint
@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "version": "0.2.0",
        "llmProvider": config.LLM_PROVIDER
    }

# Serve Static Web Client from public/
public_dir = Path.cwd() / "public"
if public_dir.exists():
    app.mount("/", StaticFiles(directory=str(public_dir), html=True), name="public")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=config.PORT, reload=True)
