import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy.future import select
from app.db.models import Bookmark, User, PDF
from app.core.config import settings

async def main():
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        # Get first user and pdf
        user = (await session.execute(select(User))).scalars().first()
        pdf = (await session.execute(select(PDF))).scalars().first()
        
        if not user or not pdf:
            print("Missing user or pdf")
            return
            
        print(f"User: {user.id}, PDF: {pdf.id}")
        
        # Check bookmarks
        bookmarks = (await session.execute(select(Bookmark))).scalars().all()
        print(f"Total bookmarks: {len(bookmarks)}")

asyncio.run(main())
