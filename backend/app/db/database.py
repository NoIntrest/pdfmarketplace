import logging

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

logger = logging.getLogger(__name__)

connect_args = {}
if settings.DATABASE_URL.startswith("postgresql+asyncpg://"):
    connect_args["timeout"] = 5

engine = create_async_engine(
    settings.DATABASE_URL, 
    echo=False, 
    connect_args=connect_args,
    pool_pre_ping=True
)

AsyncSessionLocal = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()

async def init_db():
    from app.db import models  # noqa: F401

    try:
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
    except Exception as exc:
        logger.warning("Database initialization skipped: %s", exc)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
