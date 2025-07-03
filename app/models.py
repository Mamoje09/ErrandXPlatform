"""
SQLAlchemy models for ErrandX platform with PostGIS support
"""
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, Numeric
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    phone = Column(String)
    user_type = Column(String, nullable=False)  # 'customer' or 'vendor'
    profile_image = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    vendor_profile = relationship("Vendor", back_populates="user", uselist=False)
    customer_bookings = relationship("Booking", foreign_keys="Booking.customer_id", back_populates="customer")
    reviews_given = relationship("Review", foreign_keys="Review.customer_id", back_populates="customer")

class Vendor(Base):
    __tablename__ = "vendors"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    business_name = Column(String, nullable=False)
    business_description = Column(Text)
    service_radius = Column(Float, default=10.0)  # in kilometers
    location = Column(Geometry('POINT'))  # PostGIS point for exact location
    location_address = Column(String)
    working_hours = Column(Text)  # JSON string for working hours
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    completed_jobs = Column(Integer, default=0)
    is_verified = Column(Boolean, default=False)
    bank_account = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="vendor_profile")
    vendor_services = relationship("VendorService", back_populates="vendor")
    bookings = relationship("Booking", back_populates="vendor")
    reviews = relationship("Review", foreign_keys="Review.vendor_id", back_populates="vendor")

class Service(Base):
    __tablename__ = "services"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    category = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    vendor_services = relationship("VendorService", back_populates="service")
    bookings = relationship("Booking", back_populates="service")

class VendorService(Base):
    __tablename__ = "vendor_services"
    
    id = Column(Integer, primary_key=True, index=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    base_price = Column(Numeric(10, 2), nullable=False)
    price_description = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    vendor = relationship("Vendor", back_populates="vendor_services")
    service = relationship("Service", back_populates="vendor_services")

class Booking(Base):
    __tablename__ = "bookings"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    service_address = Column(String, nullable=False)
    service_location = Column(Geometry('POINT'))  # PostGIS point for service location
    service_date = Column(DateTime, nullable=False)
    total_amount = Column(Numeric(10, 2), nullable=False)
    commission_rate = Column(Float, default=0.15)  # 15% commission
    commission_amount = Column(Numeric(10, 2), nullable=False)
    vendor_amount = Column(Numeric(10, 2), nullable=False)
    status = Column(String, default="pending")  # pending, confirmed, in_progress, completed, cancelled
    payment_status = Column(String, default="pending")  # pending, completed, failed
    payment_reference = Column(String)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    customer = relationship("User", foreign_keys=[customer_id], back_populates="customer_bookings")
    vendor = relationship("Vendor", back_populates="bookings")
    service = relationship("Service", back_populates="bookings")
    review = relationship("Review", back_populates="booking", uselist=False)

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    booking_id = Column(Integer, ForeignKey("bookings.id"), unique=True, nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5 stars
    comment = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    customer = relationship("User", foreign_keys=[customer_id], back_populates="reviews_given")
    vendor = relationship("Vendor", foreign_keys=[vendor_id], back_populates="reviews")
    booking = relationship("Booking", back_populates="review")

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String, nullable=False)  # booking, payment, system
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User")