from pydantic import BaseModel, EmailStr
from typing import Optional

class UserProfile(BaseModel):
    uid: str
    email: Optional[str] = None
    businessName: Optional[str] = None
    contactPerson: Optional[str] = None
    mobileNumber: Optional[str] = None
    gst: Optional[str] = None
    role: str = "user"
    address: Optional[dict] = None
    assignedSalesmanId: Optional[str] = None

# Schema for finishing registration after Phone OTP
class AdminSignup(BaseModel):
    idToken: str
    name: str
    email: EmailStr

# Schema for login verification
class TokenSchema(BaseModel):
    idToken: str
