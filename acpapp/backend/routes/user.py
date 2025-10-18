# users.py - User Authentication Router
from typing import List
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from database import database
# Import the security library
import bcrypt 

router = APIRouter()

# --- Admin Configuration ---
ADMIN_USERNAME = "Admin"
ADMIN_EMAIL = "staff@zeedmovies.com"

# --- Helper Functions for Security ---

def hash_password(password: str) -> str:
    # Hash the password with a generated salt
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Verify the plain text password against the stored hash
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

# --- Pydantic Models ---

class UserCreate(BaseModel):
    username: str
    email: str # Added email to match SQL table
    password: str

class UserLogin(BaseModel):
    username: str
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str

# NEW: Pydantic model for changing the password
class PasswordChange(BaseModel):
    email: str
    new_password: str

# --- Endpoints ---

# Register
@router.post("/register/", response_model=UserOut)
async def register(user: UserCreate):
    # 1. Hash the incoming password
    hashed_pass = hash_password(user.password)
    
    query = """
        INSERT INTO users (username, email, hashed_password)
        VALUES (:username, :email, :hashed_password)
        RETURNING id, username
    """
    values = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_pass
    }
    
    try:
        new_user = await database.fetch_one(query, values)
        return new_user
    except Exception as e:
        # Common error: Duplicate username or email
        raise HTTPException(status_code=400, detail=f"Registration failed, ensure username and email are unique. Error: {e}")

# Login
@router.post("/login/")
async def login(user: UserLogin):
    query = "SELECT id, hashed_password FROM users WHERE username = :username AND email = :email"
    result = await database.fetch_one(query, {"username": user.username, "email": user.email})


    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="User with that username and email not found"
        )
    
    if not verify_password(user.password, result["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Incorrect password"
        )
    
    # Check if this is the admin user
    is_admin = (user.username == ADMIN_USERNAME and user.email == ADMIN_EMAIL)
    
    # --- MODIFIED RESPONSE ---
    # Now returns username, email, and admin status
    return {
        "message": "Login successful", 
        "user_id": result["id"], 
        "username": user.username,
        "email": user.email,
        "is_admin": is_admin
    }


# NEW: Endpoint to change/reset a user's password
@router.post("/password_change/")
async def change_password(data: PasswordChange):
    # 1. Find the user by email first
    find_user_query = "SELECT id FROM users WHERE email = :email"
    user = await database.fetch_one(find_user_query, {"email": data.email})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User with this email not found."
        )

    # 2. Hash the new password
    hashed_new_password = hash_password(data.new_password)

    # 3. Update the password in the database
    update_query = """
        UPDATE users 
        SET hashed_password = :hashed_password 
        WHERE email = :email
    """
    values = {
        "hashed_password": hashed_new_password,
        "email": data.email
    }
    
    await database.execute(update_query, values)
    
    return {"message": "Password updated successfully"}


# List Users (Simplified for example)
@router.get("/users/", response_model=List[UserOut])
async def list_users():
    query = "SELECT id, username FROM users"
    return await database.fetch_all(query)

# Delete User (Needs authentication in a real app)
@router.delete("/users/{username}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(username: str):
    query = "DELETE FROM users WHERE username = :username"
    await database.execute(query, {"username": username})
    return