# bookings.py - Booking Management Router (updated)
from typing import List
from datetime import datetime
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel
from database import database

router = APIRouter()

# --- Pydantic Models ---

class BookingBase(BaseModel):
    # user_id will be assumed as 1 for now (no auth)
    movie_id: int
    theater_id: str
    show_time: str
    ticket_quantity: int
    amount_paid: float  # numeric(10,2)


class BookingCreate(BookingBase):
    pass

# This model is for the JOINed query result
class BookingOutWithMovie(BaseModel):
    id: int
    movie: str # The movie title from the joined table
    theater_id: str
    show_time: str
    ticket_quantity: int
    amount_paid: float
    booked_at: datetime

    class Config:
        orm_mode = True


class BookingOut(BookingBase):
    id: int
    user_id: int # Return user_id for completeness
    booked_at: datetime

    class Config:
        orm_mode = True

# --- NEW: Model for cancellation response ---
class BookingCancelOut(BaseModel):
    message: str
    booking_id: int


# --- Endpoints ---

@router.post("/bookings/", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
async def create_booking(booking: BookingCreate):
    """
    Creates a booking after verifying ticket availability. This function now operates
    within a database transaction to ensure data integrity.
    """
    async with database.transaction():
        # Step 1: Find the ticket record and check inventory
        ticket_query = "SELECT id, total_inventory, tickets_sold, price FROM tickets WHERE movie_id = :movie_id"
        ticket_record = await database.fetch_one(ticket_query, {"movie_id": booking.movie_id})

        if not ticket_record:
            raise HTTPException(status_code=404, detail="Tickets for this movie are not configured.")

        available_tickets = ticket_record['total_inventory'] - ticket_record['tickets_sold']
        if available_tickets < booking.ticket_quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough tickets available. Only {available_tickets} left."
            )

        # Step 2: Create the booking record (assuming user_id=1 for now)
        booking_insert_query = """
            INSERT INTO bookings (user_id, movie_id, theater_id, show_time, ticket_quantity, amount_paid, booked_at)
            VALUES (:user_id, :movie_id, :theater_id, :show_time, :ticket_quantity, :amount_paid, NOW())
            RETURNING *
        """
        # Hardcoding user_id = 1 as there's no authentication system in place yet
        booking_values = {**booking.dict(), "user_id": 1}
        new_booking = await database.fetch_one(booking_insert_query, booking_values)

        # Step 3: Update the ticket inventory
        ticket_update_query = """
            UPDATE tickets
            SET tickets_sold = tickets_sold + :quantity,
                earnings = earnings + (:quantity * price),
                total_inventory = total_inventory - :quantity
            WHERE id = :ticket_id
        """
        await database.execute(ticket_update_query, {"quantity": booking.ticket_quantity, "ticket_id": ticket_record['id']})

        return new_booking


@router.get("/bookings/user/{user_id}", response_model=List[BookingOutWithMovie])
async def list_user_bookings(user_id: int):
    """
    Lists all bookings for a specific user, joining with the movies table
    to include the movie title in the response.
    """
    query = """
        SELECT
            b.id,
            m.title AS movie,
            b.theater_id,
            b.show_time,
            b.ticket_quantity,
            b.amount_paid,
            b.booked_at
        FROM bookings b
        JOIN movies m ON b.movie_id = m.id
        WHERE b.user_id = :user_id
        ORDER BY b.booked_at DESC
    """
    return await database.fetch_all(query, {"user_id": user_id})


# --- NEW: Endpoint to cancel/delete a booking ---

@router.delete("/bookings/{booking_id}", response_model=BookingCancelOut)
async def cancel_booking(booking_id: int):
    """
    Cancels a booking, restores the ticket inventory, and processes a "refund"
    by reversing the earnings.
    """
    async with database.transaction():
        # Step 1: Find the booking to be deleted
        booking_query = "SELECT movie_id, ticket_quantity, amount_paid FROM bookings WHERE id = :id"
        booking_to_delete = await database.fetch_one(booking_query, {"id": booking_id})

        if not booking_to_delete:
            raise HTTPException(status_code=404, detail="Booking not found.")

        # Step 2: Find the corresponding ticket record to update inventory
        ticket_query = "SELECT id FROM tickets WHERE movie_id = :movie_id"
        ticket_record = await database.fetch_one(ticket_query, {"movie_id": booking_to_delete['movie_id']})

        if not ticket_record:
            # This is an internal data integrity issue if a booking exists but the movie/ticket record doesn't
            raise HTTPException(status_code=500, detail="Internal error: Cannot find associated ticket record for refund.")

        # Step 3: Update ticket inventory (reverse of create_booking)
        # We add tickets back to total_inventory, subtract from tickets_sold, and reduce earnings.
        ticket_update_query = """
            UPDATE tickets
            SET tickets_sold = tickets_sold - :quantity,
                earnings = earnings - :amount,
                total_inventory = total_inventory + :quantity
            WHERE id = :ticket_id
        """
        await database.execute(ticket_update_query, {
            "quantity": booking_to_delete['ticket_quantity'],
            "amount": booking_to_delete['amount_paid'],
            "ticket_id": ticket_record['id']
        })

        # Step 4: Delete the booking
        delete_query = "DELETE FROM bookings WHERE id = :id"
        await database.execute(delete_query, {"id": booking_id})

        return {
            "message": "Booking successfully cancelled and refund processed.",
            "booking_id": booking_id
        }