from pydantic import BaseModel
from typing import Optional, List

class Product(BaseModel):
    id: Optional[str] = None
    itemName: str
    price: float
    stock: int
    category: str
    photoURL: Optional[str] = None
    hsnCode: Optional[str] = None
    itemNumber: Optional[str] = None
    GST: Optional[float] = None
    isActive: bool = True
    packagingUnit: Optional[str] = None
    size: Optional[str] = None
    serialNumber: Optional[str] = None
