import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from app.core.config import settings
from sqlalchemy import text

async def main():
    engine = create_async_engine(settings.DATABASE_URL)
    async with engine.begin() as conn:
        result = await conn.execute(text("""
            SELECT udt_name 
            FROM information_schema.columns 
            WHERE table_name = 'purchases' AND column_name = 'status'
        """))
        for row in result.fetchall():
            print(row)
        
asyncio.run(main())
