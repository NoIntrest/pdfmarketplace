import razorpay
import uuid
from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.db.database import get_db
from app.db.models import PDF, Purchase, User
from app.api.dependencies import get_current_user

router = APIRouter()

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

class CartItem(BaseModel):
    id: str

class CreateOrderRequest(BaseModel):
    items: List[CartItem]

class VerifySignatureRequest(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str
    items: List[CartItem]

@router.post("/start")
async def create_order(request: CreateOrderRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        if not request.items:
            raise HTTPException(status_code=400, detail="Cart is empty")

        pdf_ids = [item.id for item in request.items]
        
        # Fetch all PDFs to verify pricing
        result = await db.execute(select(PDF).where(PDF.id.in_(pdf_ids)))
        pdfs = result.scalars().all()

        if len(pdfs) != len(pdf_ids):
            raise HTTPException(status_code=400, detail="One or more items in cart are invalid")

        total_amount_inr = sum(pdf.price for pdf in pdfs)
        amount_in_paise = int(total_amount_inr * 100)

        if amount_in_paise <= 0:
            raise HTTPException(status_code=400, detail="Order amount must be greater than 0")

        # Create order with Razorpay
        order_data = {
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"receipt_{uuid.uuid4().hex[:10]}"
        }

        try:
            razorpay_order = razorpay_client.order.create(data=order_data)
            return {
                "order_id": razorpay_order["id"],
                "amount": razorpay_order["amount"],
                "currency": razorpay_order["currency"]
            }
        except Exception as e:
            import traceback
            import logging
            logging.error(f"Razorpay order create error: {traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        import logging
        logging.error(f"Global error: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")


@router.post("/verify")
async def verify_signature(request: VerifySignatureRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    import traceback
    try:
        # 1. Verify Signature
        try:
            razorpay_client.utility.verify_payment_signature({
                'razorpay_order_id': request.razorpay_order_id,
                'razorpay_payment_id': request.razorpay_payment_id,
                'razorpay_signature': request.razorpay_signature
            })
        except razorpay.errors.SignatureVerificationError as e:
            import logging
            logging.error(f"Signature mismatch: {str(e)}")
            raise HTTPException(status_code=400, detail="Invalid payment signature")
        
        # 2. Fetch actual payment details from Razorpay to prevent amount tampering
        try:
            payment = razorpay_client.payment.fetch(request.razorpay_payment_id)
        except Exception as e:
            import logging
            logging.error(f"Failed to fetch payment details from Razorpay: {str(e)}")
            raise HTTPException(status_code=400, detail="Could not verify payment details with Razorpay")

        actual_amount_paid_paise = payment.get("amount", 0)
        
        # 3. Fetch PDFs to calculate expected amount
        pdf_ids = [item.id for item in request.items]
        result = await db.execute(select(PDF).where(PDF.id.in_(pdf_ids)))
        pdfs = result.scalars().all()

        if len(pdfs) != len(pdf_ids):
            raise HTTPException(status_code=400, detail="One or more items in cart are invalid")

        expected_amount_inr = sum(pdf.price for pdf in pdfs)
        expected_amount_paise = int(expected_amount_inr * 100)

        # 4. Verify that the paid amount matches the expected amount
        if actual_amount_paid_paise < expected_amount_paise:
            raise HTTPException(status_code=400, detail="Payment amount is less than the expected amount")

        # 5. Store purchases
        for pdf in pdfs:
            purchase = Purchase(
                id=str(uuid.uuid4()),
                userId=current_user.id,
                pdfId=pdf.id,
                razorpayPaymentId=request.razorpay_payment_id,
                razorpayOrderId=request.razorpay_order_id,
                razorpaySignature=request.razorpay_signature,
                amountPaid=pdf.price,
                status="PAID"
            )
            db.add(purchase)

        await db.commit()

        return {"status": "success", "message": "Payment verified and purchases recorded"}
    except Exception as e:
        import traceback
        import logging
        logging.error(f"Error in verify_signature: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))
