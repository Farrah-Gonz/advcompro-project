# tickets.py - Ticket Inventory Router (updated for single ticket type per movie)
from typing import List
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from database import database

router = APIRouter()

# --- Pydantic Models ---

class TicketBase(BaseModel):
    movie_id: int  # references movies.id
    price: float   # numeric(6,2)
    total_inventory: int  # total available tickets


class TicketCreate(TicketBase):
    # tickets_sold and earnings are handled by DB defaults
    pass


class TicketUpdateInventory(BaseModel):
    total_inventory: int = Field(..., gt=0)  # must be positive


class TicketOut(TicketBase):
    id: int
    tickets_sold: int
    earnings: float  # numeric(10,2)

    class Config:
        orm_mode = True


# --- Endpoints ---

# Create a ticket record for a movie
@router.post("/tickets/", response_model=TicketOut, status_code=status.HTTP_201_CREATED)
async def create_ticket(ticket: TicketCreate):
    query = """
        INSERT INTO tickets (movie_id, price, total_inventory, tickets_sold, earnings)
        VALUES (:movie_id, :price, :total_inventory, 0, 0)
        RETURNING *
    """
    values = ticket.dict()

    try:
        new_ticket = await database.fetch_one(query, values)
        return new_ticket
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to create ticket entry. Error: {e}"
        )


# List all tickets for a specific movie
@router.get("/tickets/movie/{movie_id}", response_model=List[TicketOut])
async def list_movie_tickets(movie_id: int):
    query = "SELECT * FROM tickets WHERE movie_id = :movie_id"
    return await database.fetch_all(query, {"movie_id": movie_id})


# Update total inventory (admin use or restock)
@router.patch("/tickets/{ticket_id}/inventory", response_model=TicketOut)
async def update_ticket_inventory(ticket_id: int, update_data: TicketUpdateInventory):
    query = """
        UPDATE tickets
        SET total_inventory = :total_inventory
        WHERE id = :id
        RETURNING *
    """
    values = {"total_inventory": update_data.total_inventory, "id": ticket_id}

    updated_ticket = await database.fetch_one(query, values)
    if not updated_ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    return updated_ticket