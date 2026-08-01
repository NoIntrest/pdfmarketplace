from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import traceback
import logging

from app.core.config import settings
from app.api.endpoints import pdfs, users, flow
from app.db.database import init_db

# Configure logging
import sys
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
    import traceback
    import sys
    print(f"Unhandled Error on {request.url}:\n{traceback.format_exc()}\n", file=sys.stderr)
    origin = request.headers.get("origin", "https://pdfmarketplace-rho.vercel.app")
    return JSONResponse(
        status_code=500, 
        content={"detail": f"Internal Server Error: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true"}
    )

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
from app.api.endpoints import users, flow, pdfs, admin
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
