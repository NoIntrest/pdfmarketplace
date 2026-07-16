import asyncio
import sys
import os

# Add the backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.db.database import AsyncSessionLocal
from app.db.models import PDF
from sqlalchemy import delete

async def cleanup():
    async with AsyncSessionLocal() as session:
        await session.execute(delete(PDF))
        await session.commit()
        print("All non-existent/dummy PDFs deleted from database.")

if __name__ == "__main__":
    asyncio.run(cleanup())
