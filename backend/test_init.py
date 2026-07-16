import asyncio
from app.db.database import init_db
from app.db import models

async def main():
    try:
        await init_db()
        print("Success")
    except Exception as e:
        print("Failed:", repr(e))

if __name__ == "__main__":
    asyncio.run(main())
