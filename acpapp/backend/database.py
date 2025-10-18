import asyncio
from databases import Database

# Database config
POSTGRES_USER = "temp"
POSTGRES_PASSWORD = "temp"
POSTGRES_DB = "advcompro"
POSTGRES_HOST = "db"

DATABASE_URL = f"postgresql+asyncpg://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}/{POSTGRES_DB}"

database = Database(DATABASE_URL)


# Connection handlers
async def connect_db():
    """Connects to the database with retries."""
    retry_interval = 2  # seconds
    max_retries = 5
    for attempt in range(max_retries):
        try:
            await database.connect()
            print("INFO:     Database connection successful.")
            return  # Exit the function on success
        except Exception as e:
            print(f"WARN:     Database connection failed (attempt {attempt + 1}/{max_retries}): {e}")
            if attempt < max_retries - 1:
                print(f"INFO:     Retrying in {retry_interval} seconds...")
                await asyncio.sleep(retry_interval)
            else:
                print("ERROR:    Could not connect to the database after several attempts.")
                raise 


async def disconnect_db():
    await database.disconnect()
    print("Database disconnected")


# ----------------------------------------------------
# ---------- USERS (Table: users) ----------
# Columns: id, username, email, hashed_password

# Insert new user
async def insert_user(username: str, email: str, hashed_password: str):
    query = """
        INSERT INTO users (username, email, hashed_password)
        VALUES (:username, :email, :hashed_password)
        RETURNING id, username, email
    """
    values = {"username": username, "email": email, "hashed_password": hashed_password}
    return await database.fetch_one(query=query, values=values)


# Get user by email
async def get_user_by_email(email: str):
    query = "SELECT * FROM users WHERE email = :email"
    return await database.fetch_one(query=query, values={"email": email})


# Get user by ID
async def get_user_by_id(user_id: int):
    query = "SELECT * FROM users WHERE id = :user_id"
    return await database.fetch_one(query=query, values={"user_id": user_id})


# Delete user
async def delete_user(user_id: int):
    query = "DELETE FROM users WHERE id = :user_id RETURNING *"
    return await database.fetch_one(query=query, values={"user_id": user_id})

# ----------------------------------------------------
# ---------- MOVIES (Table: movies) ----------
# Columns: id, title, description, show_time, theater_id

async def insert_movie(title: str, description: str, show_time, theater_id: int):
    query = """
        INSERT INTO movies (title, description, show_time, theater_id)
        VALUES (:title, :description, :show_time, :theater_id)
        RETURNING id, title, description, show_time, theater_id
    """
    values = {
        "title": title,
        "description": description,
        "show_time": show_time,
        "theater_id": theater_id,
    }
    return await database.fetch_one(query, values)


# ----------------------------------------------------
# ---------- TICKETS (Table: tickets) ----------
# Columns: id, movie_id, ticket_type, price, total_inventory, tickets_sold, earnings

async def insert_ticket_type(movie_id: int, ticket_type: str, price: float, total_inventory: int):
    # Note: tickets_sold and earnings will typically start at 0 or be updated later
    query = """
        INSERT INTO tickets (movie_id, ticket_type, price, total_inventory, tickets_sold, earnings)
        VALUES (:movie_id, :ticket_type, :price, :total_inventory, 0, 0.00)
        RETURNING *
    """
    values = {
        "movie_id": movie_id,
        "ticket_type": ticket_type,
        "price": price,
        "total_inventory": total_inventory,
    }
    return await database.fetch_one(query, values)


# ----------------------------------------------------
# ---------- BOOKINGS (Table: bookings) ----------
# Columns: id, username, movie_title, theater_id, show_time, ticket_quantity, amount_paid, booked_at, user_id

async def insert_booking(
    user_id: int,
    username: str,
    movie_title: str,
    theater_id: str,
    show_time: str,
    ticket_quantity: int,
    amount_paid: float,
):
    query = """
        INSERT INTO bookings (user_id, username, movie_title, theater_id, show_time, ticket_quantity, amount_paid, booked_at)
        VALUES (:user_id, :username, :movie_title, :theater_id, :show_time, :ticket_quantity, :amount_paid, NOW())
        RETURNING *
    """
    values = {
        "user_id": user_id,
        "username": username,
        "movie_title": movie_title,
        "theater_id": theater_id,
        "show_time": show_time,
        "ticket_quantity": ticket_quantity,
        "amount_paid": amount_paid,
    }
    return await database.fetch_one(query, values)


# ----------------------------------------------------
# ---------- PAYMENTS (Table: payments) ----------
# Columns: id, transaction_token, booking_id, price, cardholder_name, card_brand, card_number, paid_at

async def insert_payment(
    transaction_token: str,
    booking_id: int,
    price: float,
    cardholder_name: str,
    card_brand: str,
    card_number: str,
):
    query = """
        INSERT INTO payments (transaction_token, booking_id, price, cardholder_name, card_brand, card_number, paid_at)
        VALUES (:transaction_token, :booking_id, :price, :cardholder_name, :card_brand, :card_number, NOW())
        RETURNING *
    """
    values = {
        "transaction_token": transaction_token,
        "booking_id": booking_id,
        "price": price,
        "cardholder_name": cardholder_name,
        "card_brand": card_brand,
        "card_number": card_number,
    }
    return await database.fetch_one(query, values)