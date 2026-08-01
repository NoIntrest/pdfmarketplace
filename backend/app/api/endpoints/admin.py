from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
import datetime

from app.db.database import get_db
from app.db.models import User, Purchase, OrderStatusEnum
from app.api.dependencies import get_current_admin
from pydantic import BaseModel

router = APIRouter()

class AdminStatsResponse(BaseModel):
    totalPdfsSold: int
    totalIncomeAllTime: float
    totalIncomeToday: float
    totalIncomeThisMonth: float

@router.get("/stats", response_model=AdminStatsResponse)
async def get_admin_stats(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    now = datetime.datetime.utcnow()
    start_of_today = datetime.datetime(now.year, now.month, now.day)
    start_of_month = datetime.datetime(now.year, now.month, 1)

    # Base query for paid purchases
    base_query = select(Purchase).where(Purchase.status == OrderStatusEnum.PAID)
    
    result = await db.execute(base_query)
    purchases = result.scalars().all()
    
    total_sold = len(purchases)
    total_income_all_time = sum(p.amountPaid or 0 for p in purchases)
    
    total_income_today = sum(p.amountPaid or 0 for p in purchases if p.createdAt >= start_of_today)
    total_income_this_month = sum(p.amountPaid or 0 for p in purchases if p.createdAt >= start_of_month)

    return AdminStatsResponse(
        totalPdfsSold=total_sold,
        totalIncomeAllTime=total_income_all_time,
        totalIncomeToday=total_income_today,
        totalIncomeThisMonth=total_income_this_month
    )
