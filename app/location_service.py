"""
Location-based services using PostGIS for ErrandX platform
"""
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import text, func
from geoalchemy2.functions import ST_DWithin, ST_Distance, ST_Point
from .models import Vendor, VendorService, Service, User
from decimal import Decimal

class LocationService:
    """Service for location-based vendor matching using PostGIS"""
    
    def find_nearby_vendors(
        self,
        db: Session,
        latitude: float,
        longitude: float,
        radius_km: float = 10.0,
        service_id: Optional[int] = None
    ) -> List[dict]:
        """
        Find vendors near a given location using PostGIS
        
        Args:
            db: Database session
            latitude: Latitude of the search location
            longitude: Longitude of the search location
            radius_km: Search radius in kilometers
            service_id: Optional service ID to filter by
            
        Returns:
            List of vendors with their services and distances
        """
        
        # Create a point from the given coordinates
        search_point = func.ST_GeomFromText(f'POINT({longitude} {latitude})', 4326)
        
        # Base query for vendors
        query = db.query(
            Vendor,
            User,
            func.ST_Distance(
                func.ST_Transform(Vendor.location, 3857),
                func.ST_Transform(search_point, 3857)
            ).label('distance_meters')
        ).join(User, Vendor.user_id == User.id)
        
        # Filter by location radius (convert km to meters)
        radius_meters = radius_km * 1000
        query = query.filter(
            func.ST_DWithin(
                func.ST_Transform(Vendor.location, 3857),
                func.ST_Transform(search_point, 3857),
                radius_meters
            )
        )
        
        # Filter by service if specified
        if service_id:
            query = query.join(VendorService, Vendor.id == VendorService.vendor_id)
            query = query.filter(VendorService.service_id == service_id)
            query = query.filter(VendorService.is_active == True)
        
        # Order by distance
        query = query.order_by('distance_meters')
        
        results = query.all()
        
        vendors_list = []
        for vendor, user, distance in results:
            # Get vendor services
            vendor_services = db.query(VendorService, Service).join(
                Service, VendorService.service_id == Service.id
            ).filter(
                VendorService.vendor_id == vendor.id,
                VendorService.is_active == True
            ).all()
            
            services_data = []
            for vs, service in vendor_services:
                services_data.append({
                    "id": vs.id,
                    "service_id": service.id,
                    "service_name": service.name,
                    "service_category": service.category,
                    "base_price": float(vs.base_price),
                    "price_description": vs.price_description
                })
            
            vendor_data = {
                "id": vendor.id,
                "user_id": vendor.user_id,
                "business_name": vendor.business_name,
                "business_description": vendor.business_description,
                "location_address": vendor.location_address,
                "rating": vendor.rating,
                "total_reviews": vendor.total_reviews,
                "completed_jobs": vendor.completed_jobs,
                "is_verified": vendor.is_verified,
                "distance_km": round(distance / 1000, 2) if distance else 0,
                "user": {
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "phone": user.phone,
                    "profile_image": user.profile_image
                },
                "services": services_data
            }
            
            vendors_list.append(vendor_data)
        
        return vendors_list
    
    def update_vendor_location(
        self,
        db: Session,
        vendor_id: int,
        latitude: float,
        longitude: float,
        address: str = None
    ) -> bool:
        """Update vendor location with PostGIS point"""
        
        vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
        if not vendor:
            return False
        
        # Create PostGIS point
        point_wkt = f'POINT({longitude} {latitude})'
        vendor.location = func.ST_GeomFromText(point_wkt, 4326)
        
        if address:
            vendor.location_address = address
        
        db.commit()
        return True
    
    def calculate_distance(
        self,
        db: Session,
        lat1: float,
        lon1: float,
        lat2: float,
        lon2: float
    ) -> float:
        """Calculate distance between two points in kilometers"""
        
        point1 = func.ST_GeomFromText(f'POINT({lon1} {lat1})', 4326)
        point2 = func.ST_GeomFromText(f'POINT({lon2} {lat2})', 4326)
        
        # Calculate distance in meters and convert to kilometers
        distance_query = db.query(
            func.ST_Distance(
                func.ST_Transform(point1, 3857),
                func.ST_Transform(point2, 3857)
            )
        )
        
        distance_meters = distance_query.scalar()
        return distance_meters / 1000 if distance_meters else 0
    
    def get_vendors_in_polygon(
        self,
        db: Session,
        polygon_coordinates: List[List[float]]
    ) -> List[dict]:
        """Find vendors within a polygon area"""
        
        # Create polygon WKT string
        polygon_points = [f"{lon} {lat}" for lat, lon in polygon_coordinates]
        polygon_wkt = f"POLYGON(({', '.join(polygon_points)}, {polygon_points[0]}))"
        
        polygon_geom = func.ST_GeomFromText(polygon_wkt, 4326)
        
        vendors = db.query(Vendor, User).join(
            User, Vendor.user_id == User.id
        ).filter(
            func.ST_Within(Vendor.location, polygon_geom)
        ).all()
        
        vendors_list = []
        for vendor, user in vendors:
            vendor_data = {
                "id": vendor.id,
                "business_name": vendor.business_name,
                "business_description": vendor.business_description,
                "location_address": vendor.location_address,
                "rating": vendor.rating,
                "total_reviews": vendor.total_reviews,
                "user": {
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "phone": user.phone
                }
            }
            vendors_list.append(vendor_data)
        
        return vendors_list
    
    def seed_sample_locations(self, db: Session):
        """Seed database with sample vendor locations for testing"""
        
        # Sample locations in Lagos, Nigeria
        sample_locations = [
            {
                "business_name": "Premium Car Detailing",
                "latitude": 6.5244,
                "longitude": 3.3792,
                "address": "Victoria Island, Lagos"
            },
            {
                "business_name": "Swift Clean Services",
                "latitude": 6.4585,
                "longitude": 3.3691,
                "address": "Yaba, Lagos"
            },
            {
                "business_name": "Elite Auto Care",
                "latitude": 6.6018,
                "longitude": 3.3515,
                "address": "Ikeja, Lagos"
            },
            {
                "business_name": "Quick Wash Pro",
                "latitude": 6.4418,
                "longitude": 3.4083,
                "address": "Surulere, Lagos"
            }
        ]
        
        for location_data in sample_locations:
            # Check if vendor already exists
            existing = db.query(Vendor).filter(
                Vendor.business_name == location_data["business_name"]
            ).first()
            
            if not existing:
                # Create user first
                user = User(
                    email=f"{location_data['business_name'].lower().replace(' ', '.')}@errandx.com",
                    password_hash="$2b$12$dummy_hash",
                    first_name="Business",
                    last_name="Owner",
                    user_type="vendor"
                )
                db.add(user)
                db.flush()
                
                # Create vendor with PostGIS location
                point_wkt = f"POINT({location_data['longitude']} {location_data['latitude']})"
                
                vendor = Vendor(
                    user_id=user.id,
                    business_name=location_data["business_name"],
                    business_description="Professional car detailing and cleaning services",
                    location=func.ST_GeomFromText(point_wkt, 4326),
                    location_address=location_data["address"],
                    service_radius=15.0,
                    rating=4.5,
                    total_reviews=25,
                    completed_jobs=100,
                    is_verified=True
                )
                db.add(vendor)
        
        db.commit()