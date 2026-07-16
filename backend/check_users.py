import asyncio
from sqlalchemy import text
from app.db.database import engine

async def main():
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT id, email, name, role FROM users"))
        rows = res.fetchall()
        print("Users count:", len(rows))
        for row in rows:
            print(row)

asyncio.run(main())
