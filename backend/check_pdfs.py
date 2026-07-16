import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from app.core.config import settings
from sqlalchemy import text

async def main():
    engine = create_async_engine(settings.DATABASE_URL)
    async with engine.begin() as conn:
        result = await conn.execute(text("SELECT title, slug FROM pdfs WHERE slug = 'trial'"))
        print("Existing:", result.fetchall())
        
asyncio.run(main())
