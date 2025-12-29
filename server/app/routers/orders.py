from fastapi import APIRouter
from typing import List
from app.models.order import Order
from app.services.firebase import get_db

router = APIRouter()

@router.get("/")
async def get_orders():
    try:
        db = get_db()
        orders_ref = db.collection("Orders") # Capital 'O'
        docs = orders_ref.get()
        orders = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            
            # Convert timestamp to string for JSON serialization
            if "orderDate" in data and hasattr(data["orderDate"], "isoformat"):
                data["orderDate"] = data["orderDate"].isoformat()
            elif "orderDate" in data:
                data["orderDate"] = str(data["orderDate"])
            
            orders.append(data)
        return orders
    except Exception as e:
        print(f"Error fetching orders: {e}")
        return []
