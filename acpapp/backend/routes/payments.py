# payments.py - Payment Processing Router (updated)
from typing import List
from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from database import database

router = APIRouter()

# --- Pydantic Models ---

class PaymentBase(BaseModel):
    booking_id: int
    amount: float
    cardholder_name: str
    card_number: str  # last 4 digits only


class PaymentCreate(PaymentBase):
    pass


class PaymentOut(PaymentBase):
    id: int
    paid_at: datetime
    status: str

    class Config:
        orm_mode = True


# --- Endpoints ---

# Record Payment
@router.post("/payments/", response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
async def record_payment(payment: PaymentCreate):
    query = """
        INSERT INTO payments (booking_id, amount, cardholder_name, card_number, paid_at, status)
        VALUES (:booking_id, :amount, :cardholder_name, :card_number, NOW(), 'paid')
        RETURNING *
    """
    try:
        new_payment = await database.fetch_one(query, payment.dict())
        return new_payment
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Payment failed to record. Error: {e}")


# List Payments for a Booking
@router.get("/payments/booking/{booking_id}", response_model=List[PaymentOut])
async def list_booking_payments(booking_id: int):
    query = """
        SELECT * FROM payments
        WHERE booking_id = :booking_id
        ORDER BY paid_at DESC
    """
    return await database.fetch_all(query, {"booking_id": booking_id})
