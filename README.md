# ErrandX - Location-Based Service Marketplace Platform

A complete Python-based service marketplace platform connecting customers with local service providers, featuring location-based matching, secure payments, and real-time booking management.

## 🚀 Features

### Core Platform Features
- **User Authentication**: JWT-based secure authentication for customers and vendors
- **Location-Based Matching**: PostGIS integration for precise vendor-customer proximity matching
- **Service Booking**: Complete booking lifecycle management with status tracking
- **Payment Integration**: Flutterwave payment processing with webhook support
- **Rating & Reviews**: Customer feedback system for service quality assurance
- **Commission Model**: Transparent 15% commission structure for platform sustainability

### Technical Features
- **FastAPI Backend**: High-performance async Python web framework
- **PostgreSQL with PostGIS**: Advanced geospatial database capabilities
- **SQLAlchemy ORM**: Type-safe database operations with relationship mapping
- **Pydantic Validation**: Comprehensive request/response data validation
- **RESTful API**: Well-documented API endpoints with OpenAPI/Swagger
- **Professional UI**: Clean, responsive landing page with feature showcase

## 🛠 Technology Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy, Alembic
- **Database**: PostgreSQL with PostGIS extension
- **Authentication**: JWT tokens with bcrypt password hashing
- **Payments**: Flutterwave API integration
- **Geospatial**: PostGIS for location calculations and proximity matching
- **Validation**: Pydantic for data validation and serialization

## 📋 Requirements

- Python 3.11+
- PostgreSQL with PostGIS extension
- Flutterwave API credentials (optional for payments)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Environment Setup
Create a `.env` file with the following variables:
```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/errandx

# Security
SECRET_KEY=your-secret-key-here-change-in-production

# Flutterwave Payment Configuration (Optional)
FLUTTERWAVE_PUBLIC_KEY=your-flutterwave-public-key
FLUTTERWAVE_SECRET_KEY=your-flutterwave-secret-key
FLUTTERWAVE_WEBHOOK_HASH=your-webhook-hash
```

### 3. Database Setup
```bash
# Create database and enable PostGIS
createdb errandx
psql errandx -c "CREATE EXTENSION postgis;"

# Run database migrations (auto-created by SQLAlchemy)
python -c "from app.database import engine; from app.models import Base; Base.metadata.create_all(engine)"
```

### 4. Run the Application
```bash
python run_python.py
```

The application will be available at:
- **Main Application**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - Register new user (customer/vendor)
- `POST /auth/login` - User authentication

### Services
- `GET /services` - List all available services
- `POST /services` - Create new service (admin)

### Vendors
- `GET /vendors/nearby` - Find vendors by location
- `POST /vendors` - Create vendor profile
- `GET /vendors/me` - Get current vendor profile

### Bookings
- `POST /bookings` - Create new booking
- `GET /bookings` - Get user bookings
- `PUT /bookings/{id}/status` - Update booking status

### Payments
- `POST /payments/initialize` - Initialize Flutterwave payment
- `POST /payments/webhook` - Handle payment webhooks

### Dashboard
- `GET /dashboard/stats` - Get user statistics

### Reviews
- `POST /reviews` - Create vendor review

## 🏗 Project Structure

```
errandx/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application setup
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # Authentication utilities
│   ├── payments.py          # Flutterwave integration
│   └── location_service.py  # PostGIS location services
├── run_python.py            # Application runner
└── README.md               # This file
```

## 🗄 Database Schema

### Core Tables
- **users**: Customer and vendor accounts
- **vendors**: Business profiles with location data
- **services**: Available service categories
- **vendor_services**: Vendor-specific service offerings
- **bookings**: Service requests with payment tracking
- **reviews**: Customer feedback system
- **notifications**: User notification system

### Location Features
- PostGIS POINT geometry for precise vendor locations
- Spatial indexing for efficient proximity searches
- Distance calculations in kilometers
- Service radius filtering

## 💳 Payment Integration

### Flutterwave Features
- Secure payment initialization
- Webhook verification
- Multiple payment methods support
- Transaction verification
- Virtual account creation (optional)

### Commission Model
- 15% platform commission on each transaction
- Automatic commission calculation
- Transparent vendor payout amounts
- Payment status tracking

## 🌍 Location Services

### PostGIS Integration
- Precise latitude/longitude storage
- Efficient spatial queries for vendor discovery
- Distance-based sorting
- Service radius filtering
- Polygon area searches

### Vendor Matching
- Find vendors within specified radius
- Sort by proximity to customer
- Filter by service availability
- Real-time location updates

## 🔐 Security Features

- JWT-based authentication
- Bcrypt password hashing
- Request validation with Pydantic
- CORS configuration
- Secure API key management

## 📊 Analytics & Reporting

### Customer Dashboard
- Total bookings and spending
- Booking status tracking
- Favorite vendor statistics

### Vendor Dashboard
- Earnings and commission tracking
- Booking completion rates
- Customer ratings and reviews
- Performance metrics

## 🚀 Deployment

### Production Setup
1. Use PostgreSQL with PostGIS in production
2. Set secure SECRET_KEY and database credentials
3. Configure Flutterwave API keys
4. Set up proper CORS origins
5. Use HTTPS for secure connections
6. Configure webhook endpoints

### Environment Variables
```bash
DATABASE_URL=postgresql://user:pass@prod-host:5432/errandx
SECRET_KEY=secure-production-key
FLUTTERWAVE_PUBLIC_KEY=pk_live_...
FLUTTERWAVE_SECRET_KEY=sk_live_...
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@errandx.com or create an issue in the repository.

---

Built with ❤️ using FastAPI, PostgreSQL, and PostGIS