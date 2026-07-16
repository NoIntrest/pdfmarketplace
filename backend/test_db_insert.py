import asyncio
import uuid
import datetime
from app.db.database import AsyncSessionLocal
from app.db.models import PDF

async def main():
    async with AsyncSessionLocal() as db:
        pdf = PDF(
            id=str(uuid.uuid4()),
            title="Test PDF",
            description="Test Description",
            price=10.00,
            categoryId="9ebc9d8c-3d6c-465f-b2dc-eebb96f2b1d1",
            storagePath="test.pdf",
            coverImageUrl=None,
            slug="test-pdf-" + str(uuid.uuid4())[:8],
            status="published"
        )
        db.add(pdf)
        try:
            await db.commit()
            print("Success")
        except Exception as e:
            import traceback
            traceback.print_exc()

asyncio.run(main())
