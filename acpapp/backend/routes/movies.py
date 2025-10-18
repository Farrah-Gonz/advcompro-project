# movies.py - Movie Management Router (updated)
from typing import List
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from database import database

router = APIRouter()

# --- Pydantic Models ---

class MovieBase(BaseModel):
    title: str
    description: str
    show_time: List[str]  # Array of showtimes
    theater_id: int


class MovieCreate(MovieBase):
    pass


class MovieOut(MovieBase):
    id: int

    class Config:
        orm_mode = True


# --- Endpoints ---

# Create Movie
@router.post("/movies/", response_model=MovieOut, status_code=status.HTTP_201_CREATED)
async def create_movie(movie: MovieCreate):
    query = """
        INSERT INTO movies (title, description, show_time, theater_id)
        VALUES (:title, :description, :show_time, :theater_id)
        RETURNING *
    """
    values = movie.dict()
    try:
        new_movie = await database.fetch_one(query, values)
        return new_movie
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to create movie. Error: {e}")


# List Movies
@router.get("/movies/", response_model=List[MovieOut])
async def list_movies():
    query = "SELECT * FROM movies"
    return await database.fetch_all(query)


# Get Movie by ID
@router.get("/movies/{movie_id}", response_model=MovieOut)
async def get_movie(movie_id: int):
    query = "SELECT * FROM movies WHERE id = :id"
    movie = await database.fetch_one(query, {"id": movie_id})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie
