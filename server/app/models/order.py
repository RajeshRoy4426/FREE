from pydantic import BaseModel
from typing import List, Optional
from enum import Enum

class OrderStatus(str, Enum):
    pending = "pending"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"

class OrderItem(BaseModel):
    productId: str
    quantity: int

class Order(BaseModel):
    id: Optional[str] = None
    userId: str
    orderDate: Optional[str] = None # Will convert datetime to string
    totalAmount: float = 0.0 # Derived from billDetails if needed
    status: str
    items: List[dict]
    billDetails: Optional[dict] = None
    assignedSalesmanId: Optional[str] = None
    payments: Optional[List[dict]] = None
