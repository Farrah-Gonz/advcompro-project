# fastapi/app.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

# Local imports
from database import connect_db, disconnect_db
from routes.user import router as user_router
from routes.bookings import router as bookings_router
from routes.movies import router as movies_router
from routes.payments import router as payments_router
from routes.tickets import router as tickets_router
from routes.dashboard import router as dashboard_router

# Lifespan manager for database connection (the modern way)
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handles application startup and shutdown events."""
    print("INFO:     Connecting to database...")
    await connect_db()
    yield
    print("INFO:     Disconnecting from database...")
    await disconnect_db()

# Initialize FastAPI app with the lifespan manager
app = FastAPI(title="ZEED", lifespan=lifespan)

# Define allowed origins for CORS (replace with your actual frontend URLs)
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:5173", # Common for Vite/SvelteKit
    "https://your-production-domain.com",
]

# Add CORS middleware with correct configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with specific prefixes and tags for better organization
app.include_router(user_router, prefix="/api", tags=["Users"])
app.include_router(bookings_router, prefix="/api", tags=["Bookings"])
app.include_router(movies_router, prefix="/api", tags=["Movies"])
app.include_router(payments_router, prefix="/api", tags=["Payments"])
app.include_router(tickets_router, prefix="/api", tags=["Tickets"])
app.include_router(dashboard_router, prefix="/api", tags=["Dashboard"])

# Add a simple root endpoint for health checks
@app.get("/", tags=["API Health Check"])
def read_root():
    return {"status": "ok", "message": "Welcome to the Movie Booking API!"}