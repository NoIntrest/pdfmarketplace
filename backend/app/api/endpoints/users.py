from fastapi import APIRouter, Depends
from app.db.models import User, Purchase, PDF
from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.schemas.pdf import PDFResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

router = APIRouter()

class UserMeResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    
    from pydantic import ConfigDict
    model_config = ConfigDict(from_attributes=True)

@router.get("/me", response_model=UserMeResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/me/purchases", response_model=List[PDFResponse])
async def read_users_purchases(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(PDF)
        .join(Purchase, Purchase.pdfId == PDF.id)
        .where(Purchase.userId == current_user.id)
    )
    return result.scalars().all()

from fastapi import HTTPException, status
import uuid
from app.db.models import Bookmark

@router.get("/me/bookmarks", response_model=List[PDFResponse])
async def read_users_bookmarks(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(PDF)
        .join(Bookmark, Bookmark.pdfId == PDF.id)
        .where(Bookmark.userId == current_user.id)
    )
    return result.scalars().all()

@router.post("/me/bookmarks/{pdf_id}", status_code=status.HTTP_201_CREATED)
async def add_bookmark(
    pdf_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if PDF exists
    pdf_result = await db.execute(select(PDF).where(PDF.id == pdf_id))
    pdf = pdf_result.scalars().first()
    if not pdf:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PDF not found")
        
    # Check if bookmark already exists
    bookmark_result = await db.execute(
        select(Bookmark).where(Bookmark.userId == current_user.id, Bookmark.pdfId == pdf_id)
    )
    if bookmark_result.scalars().first():
        return {"message": "Already bookmarked"}
        
    new_bookmark = Bookmark(
        id=str(uuid.uuid4()),
        userId=current_user.id,
        pdfId=pdf_id
    )
    db.add(new_bookmark)
    await db.commit()
    return {"message": "Bookmark added"}

@router.delete("/me/bookmarks/{pdf_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_bookmark(
    pdf_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    bookmark_result = await db.execute(
        select(Bookmark).where(Bookmark.userId == current_user.id, Bookmark.pdfId == pdf_id)
    )
    bookmark = bookmark_result.scalars().first()
    if bookmark:
        await db.delete(bookmark)
        await db.commit()
    return None
