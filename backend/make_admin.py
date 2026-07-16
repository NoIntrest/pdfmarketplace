import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from app.core.config import settings

async def main():
    engine = create_async_engine(settings.DATABASE_URL, echo=True)
    async with engine.begin() as conn:
        # Use a raw SQL query with no parameters to avoid asyncpg type inference issues
        # that occur when assigning a string to a Postgres Enum type.
        await conn.execute(text("UPDATE users SET role = 'ADMIN'"))
        print("Set all users to admin successfully!")

if __name__ == "__main__":
    asyncio.run(main())
