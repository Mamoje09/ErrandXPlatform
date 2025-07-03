# ErrandX - Service Marketplace Platform

## Overview

ErrandX is a full-stack service marketplace platform that connects customers with local service providers (vendors). The application allows customers to book various services like car detailing, grocery runs, and other errands, while providing vendors with a platform to manage their services and bookings.

## System Architecture

### Full-Stack Monorepo Architecture
- **Frontend**: React with TypeScript using Vite as the build tool
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **Authentication**: JWT-based authentication with bcryptjs for password hashing

### Project Structure
```
├── client/           # React frontend application
├── server/           # Express.js backend
├── shared/           # Shared TypeScript schemas and types
├── migrations/       # Database migrations
└── dist/            # Built application files
```

## Key Components

### Frontend Architecture
- **React Router**: Using `wouter` for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with CSS custom properties for theming

### Backend Architecture
- **Express.js**: RESTful API server with middleware for authentication and logging
- **Route Structure**: Modular route handlers in `server/routes.ts`
- **Database Layer**: Abstracted storage interface in `server/storage.ts`
- **Authentication**: JWT tokens with middleware-based route protection

### Database Schema
- **Users**: Customer and vendor accounts with role-based access
- **Vendors**: Business profiles with ratings, location, and service offerings
- **Services**: Predefined service categories and types
- **Bookings**: Service requests with status tracking and payment handling
- **Reviews**: Customer feedback system for vendors

## Data Flow

### User Authentication
1. User registration/login through JWT authentication
2. Token-based session management with localStorage persistence
3. Role-based access control (customer/vendor)

### Service Booking Process
1. Customer selects service category
2. System finds nearby vendors based on location
3. Customer chooses vendor and submits booking details
4. Vendor receives booking notification and can accept/decline
5. Real-time status updates throughout service completion

### Vendor Management
1. Vendor profile creation with business details
2. Service offering configuration with pricing
3. Booking management dashboard
4. Performance analytics and ratings tracking

## External Dependencies

### Core Dependencies
- **Database**: Neon Database (PostgreSQL) for production data storage
- **Authentication**: JWT tokens for secure session management
- **File Storage**: Local file system for profile images and assets
- **Payment Processing**: Placeholder for future payment integration

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across the entire application
- **Drizzle Kit**: Database migrations and schema management
- **ESBuild**: Fast bundling for production builds

## Deployment Strategy

### Development Environment
- Vite dev server for frontend with hot module replacement
- TSX for running TypeScript backend in development
- Automatic database migrations with Drizzle Kit

### Production Build
- Frontend: Vite build to static assets
- Backend: ESBuild bundle for optimized server code
- Database: PostgreSQL with connection pooling
- Environment: Node.js production server

### Configuration Management
- Environment variables for database URLs and JWT secrets
- Tailwind CSS configuration for consistent theming
- TypeScript path mapping for clean imports

## Changelog

```
Changelog:
- July 03, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```