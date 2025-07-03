"""
Pydantic schemas for API request/response models
"""
from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

# User schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    user_type: str  # 'customer' or 'vendor'
    # Vendor specific fields (optional)
    business_name: Optional[str] = None
    business_description: Optional[str] = None
    service_radius: Optional[float] = 10.0
    location: Optional[str] = None

    @validator('user_type')
    def validate_user_type(cls, v):
        if v not in ['customer', 'vendor']:
            raise ValueError('user_type must be either customer or vendor')
        return v

    @validator('business_name')
    def validate_business_name(cls, v, values):
        if values.get('user_type') == 'vendor' and not v:
            raise ValueError('business_name is required for vendors')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    phone: Optional[str]
    user_type: str
    profile_image: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Vendor schemas
class VendorCreate(BaseModel):
    business_name: str
    business_description: Optional[str] = None
    service_radius: float = 10.0
    location_address: Optional[str] = None
    working_hours: Optional[str] = None

class VendorResponse(BaseModel):
    id: int
    business_name: str
    business_description: Optional[str]
    service_radius: float
    location_address: Optional[str]
    rating: float
    total_reviews: int
    completed_jobs: int
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Service schemas
class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: str

class ServiceResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Vendor Service schemas
class VendorServiceCreate(BaseModel):
    service_id: int
    base_price: Decimal
    price_description: Optional[str] = None

class VendorServiceResponse(BaseModel):
    id: int
    vendor_id: int
    service_id: int
    base_price: Decimal
    price_description: Optional[str]
    is_active: bool
    service: ServiceResponse

    class Config:
        from_attributes = True

# Booking schemas
class BookingCreate(BaseModel):
    vendor_id: int
    service_id: int
    service_address: str
    service_date: datetime
    total_amount: Decimal
    notes: Optional[str] = None

class BookingResponse(BaseModel):
    id: int
    customer_id: int
    vendor_id: int
    service_id: int
    service_address: str
    service_date: datetime
    total_amount: Decimal
    commission_amount: Decimal
    vendor_amount: Decimal
    status: str
    payment_status: str
    payment_reference: Optional[str]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class BookingStatusUpdate(BaseModel):
    status: str

    @validator('status')
    def validate_status(cls, v):
        allowed_statuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled']
        if v not in allowed_statuses:
            raise ValueError(f'status must be one of: {", ".join(allowed_statuses)}')
        return v

# Payment schemas
class PaymentInitialize(BaseModel):
    booking_id: int

class PaymentResponse(BaseModel):
    status: str
    message: str
    data: dict

# Review schemas
class ReviewCreate(BaseModel):
    booking_id: int
    rating: int
    comment: Optional[str] = None

    @validator('rating')
    def validate_rating(cls, v):
        if v < 1 or v > 5:
            raise ValueError('rating must be between 1 and 5')
        return v

class ReviewResponse(BaseModel):
    id: int
    customer_id: int
    vendor_id: int
    booking_id: int
    rating: int
    comment: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard schemas
class CustomerStats(BaseModel):
    total_bookings: int
    total_spent: Decimal
    pending_bookings: int
    completed_bookings: int

class VendorStats(BaseModel):
    total_bookings: int
    total_earnings: Decimal
    pending_bookings: int
    completed_bookings: int
    rating: float
    total_reviews: int

# Location schemas
class LocationPoint(BaseModel):
    latitude: float
    longitude: float

class NearbyVendorsRequest(BaseModel):
    location: LocationPoint
    service_id: Optional[int] = None
    radius_km: float = 10.0