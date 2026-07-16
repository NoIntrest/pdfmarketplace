from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File, Form
import uuid
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.db.database import get_db
from app.db.models import PDF, Category, User, Purchase, PdfStatusEnum
from app.schemas.pdf import PDFCreate, PDFResponse, PDFUpdate
from app.schemas.category import CategoryCreate, CategoryResponse
from app.api.dependencies import get_current_admin, get_current_user

router = APIRouter()

# --- Categories ---

@router.get("/categories", response_model=List[CategoryResponse])
async def get_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category))
    return result.scalars().all()

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(category_in: CategoryCreate, db: AsyncSession = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    existing_category = await db.execute(
        select(Category).filter(
            or_(Category.name == category_in.name, Category.slug == category_in.slug)
        )
    )
    if existing_category.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A category with this name or slug already exists.",
        )

    category = Category(id=str(uuid.uuid4()), **category_in.model_dump())
    db.add(category)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A category with this name or slug already exists.",
        ) from exc

    await db.refresh(category)
    return category

# --- PDFs ---

@router.get("/", response_model=List[PDFResponse])
async def get_pdfs(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(PDF).offset(skip).limit(limit))
    return result.scalars().all()

@router.get("/{pdf_id}", response_model=PDFResponse)
async def get_pdf(pdf_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PDF).filter(PDF.id == pdf_id))
    pdf = result.scalars().first()
    if not pdf:
        raise HTTPException(status_code=404, detail="PDF not found")
    return pdf

@router.get("/{pdf_id}/read")
async def read_pdf(pdf_id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify user purchased this PDF
    result = await db.execute(
        select(Purchase).filter(Purchase.pdfId == pdf_id, Purchase.userId == current_user.id)
    )
    purchase = result.scalars().first()
    if not purchase:
        raise HTTPException(status_code=403, detail="You must purchase this PDF to read it")

    pdf_result = await db.execute(select(PDF).filter(PDF.id == pdf_id))
    pdf = pdf_result.scalars().first()
    if not pdf or not pdf.storagePath:
        raise HTTPException(status_code=404, detail="PDF file not found")

    from app.core.supabase import supabase_client
    
    # Generate signed URL valid for 1 hour (3600 seconds)
    try:
        response = supabase_client.storage.from_("pdfs").create_signed_url(pdf.storagePath, 3600)
        return {"signed_url": response["signedURL"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate secure URL: {str(e)}")

@router.post("/", response_model=PDFResponse, status_code=status.HTTP_201_CREATED)
async def create_pdf(pdf_in: PDFCreate, db: AsyncSession = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    category = await db.execute(select(Category).filter(Category.id == pdf_in.categoryId))
    if category.scalars().first() is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The selected category does not exist.",
        )

    pdf = PDF(id=str(uuid.uuid4()), **pdf_in.model_dump())
    db.add(pdf)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to create PDF with the supplied data.",
        ) from exc

    await db.refresh(pdf)
    return pdf

@router.post("/upload", response_model=PDFResponse, status_code=status.HTTP_201_CREATED)
async def upload_pdf(
    title: str = Form(...),
    description: str = Form(None),
    price: float = Form(...),
    categoryId: str = Form(...),
    pdf_file: UploadFile = File(...),
    thumbnail_file: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    from app.core.supabase import supabase_client
    if not supabase_client:
        raise HTTPException(status_code=500, detail="Supabase client not configured")

    category = await db.execute(select(Category).filter(Category.id == categoryId))
    if category.scalars().first() is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The selected category does not exist.",
        )

    # Upload PDF to Supabase Storage
    pdf_ext = pdf_file.filename.split(".")[-1]
    pdf_path = f"{uuid.uuid4()}.{pdf_ext}"
    pdf_content = await pdf_file.read()
    
    try:
        supabase_client.storage.from_("pdfs").upload(pdf_path, pdf_content, {"content-type": pdf_file.content_type})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload PDF: {str(e)}")

    # Upload thumbnail if present
    coverImageUrl = ""
    if thumbnail_file:
        thumb_ext = thumbnail_file.filename.split(".")[-1]
        thumb_path = f"{uuid.uuid4()}.{thumb_ext}"
        thumb_content = await thumbnail_file.read()
        try:
            supabase_client.storage.from_("covers").upload(thumb_path, thumb_content, {"content-type": thumbnail_file.content_type})
            coverImageUrl = supabase_client.storage.from_("covers").get_public_url(thumb_path)
        except Exception as e:
            pass # Non-critical if thumbnail fails

    pdf = PDF(
        id=str(uuid.uuid4()),
        title=title,
        description=description or "",
        price=price,
        categoryId=categoryId,
        storagePath=pdf_path,
        coverImageUrl=coverImageUrl,
        slug=title.lower().replace(" ", "-"),
        status=PdfStatusEnum.PUBLISHED
    )
    db.add(pdf)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to create PDF record: {str(exc)}",
        ) from exc

    await db.refresh(pdf)
    return pdf

@router.patch("/{pdf_id}", response_model=PDFResponse)
async def update_pdf(
    pdf_id: str, 
    pdf_in: PDFUpdate, 
    db: AsyncSession = Depends(get_db), 
    current_admin: User = Depends(get_current_admin)
):
    pdf_result = await db.execute(select(PDF).filter(PDF.id == pdf_id))
    pdf = pdf_result.scalars().first()
    if not pdf:
        raise HTTPException(status_code=404, detail="PDF not found")

    if pdf_in.categoryId is not None:
        category = await db.execute(select(Category).filter(Category.id == pdf_in.categoryId))
        if category.scalars().first() is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The selected category does not exist.",
            )
        pdf.categoryId = pdf_in.categoryId

    if pdf_in.title is not None:
        pdf.title = pdf_in.title
        pdf.slug = pdf_in.title.lower().replace(" ", "-")
    if pdf_in.description is not None:
        pdf.description = pdf_in.description
    if pdf_in.price is not None:
        pdf.price = pdf_in.price

    try:
        await db.commit()
        await db.refresh(pdf)
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to update PDF: {str(exc)}"
        )
    return pdf

@router.delete("/{pdf_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_pdf(pdf_id: str, db: AsyncSession = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    from app.core.supabase import supabase_client
    
    # 1. Fetch PDF
    pdf_result = await db.execute(select(PDF).filter(PDF.id == pdf_id))
    pdf = pdf_result.scalars().first()
    if not pdf:
        raise HTTPException(status_code=404, detail="PDF not found")
        
    # 2. Delete file from Supabase Storage
    try:
        if pdf.storagePath:
            supabase_client.storage.from_("pdfs").remove([pdf.storagePath])
        
        if pdf.coverImageUrl:
            # coverImageUrl is a full public URL, we need just the file path
            cover_path = pdf.coverImageUrl.split("/")[-1]
            if cover_path:
                supabase_client.storage.from_("covers").remove([cover_path])
    except Exception as e:
        print(f"Warning: Failed to delete files from storage: {e}")
        
    # 3. Delete Purchases to prevent IntegrityError
    purchases_result = await db.execute(select(Purchase).filter(Purchase.pdfId == pdf_id))
    purchases = purchases_result.scalars().all()
    for purchase in purchases:
        await db.delete(purchase)
        
    # 4. Delete PDF from DB
    await db.delete(pdf)
    
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to delete PDF due to database constraints") from exc
    return None
# Trigger reload
