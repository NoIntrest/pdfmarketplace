import asyncio
from sqlalchemy import select
from app.db.database import AsyncSessionLocal
from app.db.models import User
import sys

async def main():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User))
        print("Users:", result.scalars().all())

asyncio.run(main())
