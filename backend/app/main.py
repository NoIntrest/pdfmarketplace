import sys
import traceback
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI()

try:
    from contextlib import asynccontextmanager
    from fastapi import status, Depends
    from sqlalchemy import text
    from sqlalchemy.ext.asyncio import AsyncSession
    from app.db.database import get_db
    from fastapi.middleware.cors import CORSMiddleware
    import logging

    from app.core.config import settings
    from app.api.endpoints import pdfs, users, checkout
    from app.db.database import init_db

    logging.basicConfig(stream=sys.stdout, level=logging.ERROR)

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        yield

    app.router.lifespan_context = lifespan

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        print(f"Unhandled Error on {request.url}:\n{traceback.format_exc()}\n", file=sys.stderr)
        return JSONResponse(status_code=500, content={"detail": f"Internal Server Error: {str(exc)}"})

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["users"])
    app.include_router(pdfs.router, prefix=f"{settings.API_V1_STR}/pdfs", tags=["pdfs"])
    app.include_router(checkout.router, prefix=f"{settings.API_V1_STR}/checkout", tags=["checkout"])

    @app.get("/")
    def read_root():
        return {"message": f"Welcome to {settings.PROJECT_NAME} API"}

    @app.get(f"{settings.API_V1_STR}/keep-alive")
    async def keep_alive(db: AsyncSession = Depends(get_db)):
        try:
            await db.execute(text("SELECT 1"))
            return {"status": "ok", "message": "Database is awake"}
        except Exception as e:
            return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})

    LOAD_ERROR = None
except Exception as e:
    LOAD_ERROR = traceback.format_exc()
    print("LOAD ERROR:", LOAD_ERROR, file=sys.stderr)

    @app.api_route("/{path_name:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
    async def catch_all(path_name: str):
        return JSONResponse(status_code=500, content={"detail": "Load Error", "traceback": LOAD_ERROR})
