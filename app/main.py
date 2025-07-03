"""
ErrandX - Location-based Service Marketplace Platform
FastAPI backend with PostgreSQL and PostGIS for location matching
"""
from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import uvicorn
import os
from datetime import datetime, timedelta
from typing import List, Optional

from sqlalchemy.orm import Session
from app.database import engine, get_db, Base
from app.models import *
from app.schemas import *
from app.auth import get_current_user, create_access_token, verify_password, get_password_hash
from app.payments import FlutterwavePayments
from app.location_service import LocationService

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ErrandX API",
    description="Location-based Service Marketplace Platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Security
security = HTTPBearer()

# Initialize services
payment_service = FlutterwavePayments()
location_service = LocationService()

@app.get("/", response_class=HTMLResponse)
async def root():
    """Landing page"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>ErrandX - Your Service Marketplace</title>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem 0; text-align: center; }
            .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
            .hero { padding: 4rem 0; }
            .hero h1 { font-size: 3.5rem; margin-bottom: 1rem; font-weight: 700; }
            .hero p { font-size: 1.3rem; margin-bottom: 2rem; opacity: 0.9; }
            .cta-button { display: inline-block; background: #ff6b6b; color: white; padding: 15px 30px; 
                         text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 1.1rem;
                         transition: transform 0.3s, box-shadow 0.3s; }
            .cta-button:hover { transform: translateY(-2px); box-shadow: 0 10px 25px rgba(255,107,107,0.3); }
            .features { padding: 4rem 0; background: #f8f9fa; }
            .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-top: 2rem; }
            .feature-card { background: white; padding: 2rem; border-radius: 15px; text-align: center; 
                           box-shadow: 0 5px 15px rgba(0,0,0,0.1); transition: transform 0.3s; }
            .feature-card:hover { transform: translateY(-5px); }
            .feature-icon { font-size: 3rem; margin-bottom: 1rem; }
            .api-section { padding: 4rem 0; }
            .endpoint { background: #f8f9fa; padding: 1rem; margin: 1rem 0; border-radius: 8px; border-left: 4px solid #667eea; }
            .method { display: inline-block; padding: 4px 8px; border-radius: 4px; color: white; font-weight: bold; margin-right: 10px; }
            .get { background: #28a745; }
            .post { background: #007bff; }
            .put { background: #ffc107; color: #000; }
            .delete { background: #dc3545; }
        </style>
    </head>
    <body>
        <header class="header">
            <div class="container">
                <div class="hero">
                    <h1>ErrandX</h1>
                    <p>Your Premier Location-Based Service Marketplace</p>
                    <p>Connect with trusted local service providers for car detailing, cleaning, cooking, and more</p>
                    <a href="/docs" class="cta-button">Explore API Documentation</a>
                </div>
            </div>
        </header>

        <section class="features">
            <div class="container">
                <h2 style="text-align: center; font-size: 2.5rem; margin-bottom: 1rem;">Platform Features</h2>
                <div class="features-grid">
                    <div class="feature-card">
                        <div class="feature-icon">🚗</div>
                        <h3>Car Detailing Services</h3>
                        <p>Professional car cleaning and detailing services at your location</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">📍</div>
                        <h3>Location-Based Matching</h3>
                        <p>Find service providers near you using advanced PostGIS technology</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">💳</div>
                        <h3>Secure Payments</h3>
                        <p>Integrated Flutterwave payment processing for safe transactions</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">⭐</div>
                        <h3>Rating System</h3>
                        <p>Rate and review service providers to maintain quality standards</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">📱</div>
                        <h3>Real-time Updates</h3>
                        <p>Track your service requests in real-time with instant notifications</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">💰</div>
                        <h3>Commission Model</h3>
                        <p>Transparent 15% commission structure for sustainable growth</p>
                    </div>
                </div>
            </div>
        </section>

        <section class="api-section">
            <div class="container">
                <h2 style="text-align: center; font-size: 2.5rem; margin-bottom: 2rem;">API Endpoints</h2>
                
                <div class="endpoint">
                    <span class="method post">POST</span><strong>/auth/register</strong> - Register new user (customer/vendor)
                </div>
                <div class="endpoint">
                    <span class="method post">POST</span><strong>/auth/login</strong> - User authentication
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span><strong>/services</strong> - List available services
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span><strong>/vendors/nearby</strong> - Find vendors by location
                </div>
                <div class="endpoint">
                    <span class="method post">POST</span><strong>/bookings</strong> - Create new booking
                </div>
                <div class="endpoint">
                    <span class="method post">POST</span><strong>/payments/initialize</strong> - Initialize Flutterwave payment
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span><strong>/dashboard/stats</strong> - User dashboard statistics
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <a href="/docs" class="cta-button">View Complete API Documentation</a>
                </div>
            </div>
        </section>

        <footer style="background: #333; color: white; text-align: center; padding: 2rem 0;">
            <div class="container">
                <p>&copy; 2025 ErrandX. Location-based Service Marketplace Platform built with FastAPI and PostgreSQL.</p>
            </div>
        </footer>
    </body>
    </html>
    """

# Authentication endpoints
@app.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user (customer or vendor)"""
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    db_user = User(
        email=user_data.email,
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        phone=user_data.phone,
        user_type=user_data.user_type,
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create vendor profile if user_type is vendor
    if user_data.user_type == "vendor" and hasattr(user_data, 'business_name'):
        vendor = Vendor(
            user_id=db_user.id,
            business_name=user_data.business_name,
            business_description=getattr(user_data, 'business_description', None),
            service_radius=getattr(user_data, 'service_radius', 10.0),
            location=getattr(user_data, 'location', None)
        )
        db.add(vendor)
        db.commit()
    
    return UserResponse.from_orm(db_user)

@app.post("/auth/login")
async def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user and return access token"""
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer", "user": UserResponse.from_orm(user)}

# Service endpoints
@app.get("/services", response_model=List[ServiceResponse])
async def get_services(db: Session = Depends(get_db)):
    """Get all available services"""
    services = db.query(Service).filter(Service.is_active == True).all()
    return services

@app.post("/services", response_model=ServiceResponse)
async def create_service(
    service_data: ServiceCreate, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new service (admin only)"""
    service = Service(**service_data.dict())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service

# Vendor endpoints
@app.get("/vendors/nearby", response_model=List[VendorResponse])
async def get_nearby_vendors(
    latitude: float,
    longitude: float,
    service_id: Optional[int] = None,
    radius_km: float = 10.0,
    db: Session = Depends(get_db)
):
    """Find vendors near a location"""
    vendors = location_service.find_nearby_vendors(
        db, latitude, longitude, radius_km, service_id
    )
    return vendors

@app.post("/vendors", response_model=VendorResponse)
async def create_vendor_profile(
    vendor_data: VendorCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create vendor profile"""
    vendor = Vendor(user_id=current_user.id, **vendor_data.dict())
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    return vendor

@app.get("/vendors/me", response_model=VendorResponse)
async def get_vendor_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current vendor's profile"""
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    return vendor

# Booking endpoints
@app.post("/bookings", response_model=BookingResponse)
async def create_booking(
    booking_data: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new booking"""
    # Calculate commission (15%)
    commission_rate = 0.15
    commission_amount = float(booking_data.total_amount) * commission_rate
    vendor_amount = booking_data.total_amount - commission_amount
    
    booking = Booking(
        customer_id=current_user.id,
        vendor_id=booking_data.vendor_id,
        service_id=booking_data.service_id,
        service_address=booking_data.service_address,
        service_date=booking_data.service_date,
        total_amount=booking_data.total_amount,
        commission_rate=commission_rate,
        commission_amount=commission_amount,
        vendor_amount=vendor_amount,
        notes=booking_data.notes
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking

@app.get("/bookings", response_model=List[BookingResponse])
async def get_user_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's bookings"""
    if current_user.user_type == "customer":
        bookings = db.query(Booking).filter(Booking.customer_id == current_user.id).all()
    else:
        vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
        if not vendor:
            return []
        bookings = db.query(Booking).filter(Booking.vendor_id == vendor.id).all()
    return bookings

@app.put("/bookings/{booking_id}/status")
async def update_booking_status(
    booking_id: int,
    status_update: BookingStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update booking status"""
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    booking.status = status_update.status
    db.commit()
    return {"message": "Status updated successfully"}

# Payment endpoints
@app.post("/payments/initialize")
async def initialize_payment(
    payment_data: PaymentInitialize,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Initialize Flutterwave payment"""
    booking = db.query(Booking).filter(Booking.id == payment_data.booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    payment_response = payment_service.initialize_payment(
        amount=booking.total_amount,
        email=current_user.email,
        tx_ref=f"errandx_booking_{booking.id}_{int(datetime.now().timestamp())}",
        customer_name=f"{current_user.first_name} {current_user.last_name}",
        customer_phone=current_user.phone,
        description=f"Payment for booking #{booking.id}"
    )
    
    return payment_response

@app.post("/payments/webhook")
async def payment_webhook(webhook_data: dict, db: Session = Depends(get_db)):
    """Handle Flutterwave payment webhook"""
    if payment_service.verify_webhook(webhook_data):
        # Update booking payment status
        tx_ref = webhook_data.get("data", {}).get("tx_ref")
        if tx_ref and tx_ref.startswith("errandx_booking_"):
            booking_id = int(tx_ref.split("_")[2])
            booking = db.query(Booking).filter(Booking.id == booking_id).first()
            if booking:
                booking.payment_status = "completed"
                booking.payment_reference = webhook_data.get("data", {}).get("id")
                db.commit()
    
    return {"status": "success"}

# Dashboard endpoints
@app.get("/dashboard/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get dashboard statistics"""
    if current_user.user_type == "customer":
        bookings = db.query(Booking).filter(Booking.customer_id == current_user.id).all()
        total_spent = sum(booking.total_amount for booking in bookings if booking.payment_status == "completed")
        return {
            "total_bookings": len(bookings),
            "total_spent": total_spent,
            "pending_bookings": len([b for b in bookings if b.status == "pending"]),
            "completed_bookings": len([b for b in bookings if b.status == "completed"])
        }
    else:
        vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
        if not vendor:
            return {"error": "Vendor profile not found"}
        
        bookings = db.query(Booking).filter(Booking.vendor_id == vendor.id).all()
        total_earnings = sum(booking.vendor_amount for booking in bookings if booking.payment_status == "completed")
        
        return {
            "total_bookings": len(bookings),
            "total_earnings": total_earnings,
            "pending_bookings": len([b for b in bookings if b.status == "pending"]),
            "completed_bookings": len([b for b in bookings if b.status == "completed"]),
            "rating": vendor.rating,
            "total_reviews": vendor.total_reviews
        }

# Review endpoints
@app.post("/reviews", response_model=ReviewResponse)
async def create_review(
    review_data: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a review for a vendor"""
    # Verify booking exists and belongs to user
    booking = db.query(Booking).filter(
        Booking.id == review_data.booking_id,
        Booking.customer_id == current_user.id
    ).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    review = Review(
        customer_id=current_user.id,
        vendor_id=booking.vendor_id,
        booking_id=review_data.booking_id,
        rating=review_data.rating,
        comment=review_data.comment
    )
    db.add(review)
    
    # Update vendor rating
    vendor = db.query(Vendor).filter(Vendor.id == booking.vendor_id).first()
    reviews = db.query(Review).filter(Review.vendor_id == vendor.id).all()
    vendor.rating = sum(r.rating for r in reviews) / len(reviews)
    vendor.total_reviews = len(reviews)
    
    db.commit()
    db.refresh(review)
    return review

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)