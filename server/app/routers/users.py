from fastapi import APIRouter
from typing import List
from app.models.user import UserProfile
from app.services.firebase import get_db

router = APIRouter()

@router.get("/")
async def get_users():
    try:
        db = get_db()
        profiles_ref = db.collection("profiles")
        docs = profiles_ref.get()
        users = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            users.append(data)
        return users
    except Exception as e:
        print(f"Error fetching users: {e}")
        return []
