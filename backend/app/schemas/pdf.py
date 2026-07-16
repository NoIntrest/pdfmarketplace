from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field

class PDFBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    author: Optional[str] = None
    categoryId: str
    coverImageUrl: Optional[str] = None
    pageCount: int = 0
    slug: str
    status: str = "DRAFT"
    tags: List[str] = []

class PDFCreate(PDFBase):
    storagePath: str

class PDFUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    categoryId: Optional[str] = None

class PDFResponse(PDFBase):
    id: str
    createdAt: datetime
    updatedAt: datetime
    featured: bool
    model_config = ConfigDict(from_attributes=True)
