from fastapi import APIRouter, Depends
from app.db.models import User, Purchase, PDF
from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.schemas.pdf import PDFResponse
from pydantic import BaseModel, ConfigDict, field_validator
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

router = APIRouter()

class UserMeResponse(BaseModel):
    id: str
    email: str
    name: str = "User"
    username: str | None = None
    role: str = "USER"
    
    @field_validator("role", mode="before")
    @classmethod
    def validate_role(cls, v):
        if hasattr(v, "value"):
            return str(v.value)
        return str(v) if v else "USER"

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, v):
        return v if v else "User"
        
    model_config = ConfigDict(from_attributes=True)

@router.get("/profile", response_model=UserMeResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

class UserUpdate(BaseModel):
    name: str | None = None
    username: str | None = None

@router.put("/profile", response_model=UserMeResponse)
async def update_users_me(
    update_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if username is taken by someone else
    if update_data.username and update_data.username != current_user.username:
        result = await db.execute(select(User).where(User.username == update_data.username))
        if result.scalars().first():
            raise HTTPException(status_code=400, detail="Username is already taken")
            
    if update_data.name is not None:
        current_user.name = update_data.name
    if update_data.username is not None:
        current_user.username = update_data.username
        
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user

@router.get("/library", response_model=List[PDFResponse])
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

@router.get("/saved", response_model=List[PDFResponse])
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

@router.post("/saved/{pdf_id}", status_code=status.HTTP_201_CREATED)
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

@router.delete("/saved/{pdf_id}", status_code=status.HTTP_204_NO_CONTENT)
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
