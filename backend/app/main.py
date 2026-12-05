from contextlib import asynccontextmanager
import logging
import sys
import traceback

from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.endpoints import admin, flow, pdfs, users
from app.core.config import settings
from app.db.database import get_db

# Configure logging
logging.basicConfig(stream=sys.stdout, level=logging.ERROR)

@asynccontextmanager
async def lifespan(_: FastAPI):
    # Skip init_db on serverless cold starts to prevent timeouts
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled Error on {request.url}:\n{traceback.format_exc()}\n", file=sys.stderr)
    request_origin = request.headers.get("origin")
    headers = {}
    if request_origin and request_origin in settings.BACKEND_CORS_ORIGINS:
        headers = {
            "Access-Control-Allow-Origin": request_origin,
            "Access-Control-Allow-Credentials": "true",
        }
    detail = (
        f"Internal Server Error: {str(exc)}"
        if settings.ENVIRONMENT in {"development", "test"}
        else "Internal Server Error"
    )
    return JSONResponse(status_code=500, content={"detail": detail}, headers=headers)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["users"])
app.include_router(pdfs.router, prefix=f"{settings.API_V1_STR}/pdfs", tags=["pdfs"])
app.include_router(flow.router, prefix=f"{settings.API_V1_STR}/flow", tags=["flow"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["admin"])

@app.get("/")
def read_root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API"}

@app.get(f"{settings.API_V1_STR}/keep-alive")
async def keep_alive(db: AsyncSession = Depends(get_db)):
    """
    Endpoint to ping the database.
    Vercel Cron will hit this to prevent the free tier DB from pausing.
    """
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "ok", "message": "Database is awake"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})
