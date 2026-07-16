import asyncio
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from app.db.models import PDF
from app.core.config import settings

async def count_pdfs():
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with async_session() as session:
        from sqlalchemy import select, func
        result = await session.execute(select(func.count(PDF.id)))
        print(f"Total PDFs in DB: {result.scalar()}")

asyncio.run(count_pdfs())
