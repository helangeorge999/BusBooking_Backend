# Bus Booking System — Backend API

RESTful API backend for a bus booking system built with Node.js, Express, TypeScript, and MongoDB. Supports user registration/authentication, bus management, seat booking, and admin operations.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js + TypeScript | Runtime and language |
| Express 5 | HTTP framework |
| MongoDB + Mongoose 9 | Database and ODM |
| JWT (jsonwebtoken) | Authentication |
| Zod | Request validation |
| Multer | File uploads |
| Jest + Supertest | Testing |
| mongodb-memory-server | In-memory test database |

## Architecture

```
Routes → Middleware → Controllers → Services → Repositories → Models
```

- **Routes** — Define endpoints, attach middleware
- **Middleware** — JWT authentication, role-based authorization, file upload
- **Controllers** — Handle HTTP request/response
- **Services** — Business logic and validation
- **Repositories** — Data access layer (Mongoose queries)
- **Models** — Mongoose schemas and TypeScript interfaces

## Project Structure

```
src/
├── config/          # Database connection, environment variables
├── controllers/     # Route handlers (6 files)
├── dtos/            # Zod validation schemas
├── middleware/       # Auth, authorization, file upload
├── models/          # Mongoose schemas (User, Admin, Bus, Booking)
├── repositories/    # Data access layer
├── routes/          # API route definitions
├── services/        # Business logic
├── types/           # TypeScript declarations
├── utils/           # HttpError utility
├── __tests__/       # Unit and integration tests
├── app.ts           # Express app setup
└── index.ts         # Server entry point
```

## Prerequisites

- Node.js >= 18
- MongoDB (local or Atlas connection string)

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file (see `.env.example`):

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5050` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/defaultdb` |
| `JWT_SECRET` | Secret key for JWT signing | `default_secret` |
| `HOST_URL` | Base URL for file URLs | `http://localhost:5050` |

## Running the Server

```bash
npm run dev
```

## API Endpoints

### Authentication (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/forgot-password` | Request password reset OTP |
| POST | `/api/auth/reset-password` | Reset password with OTP |

### User Profile (Authenticated)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/profile?userId=X` | Get user profile |
| PATCH | `/api/user/profile?userId=X` | Update user profile |
| POST | `/api/user/upload-photo` | Upload profile photo |
| POST | `/api/user/change-password` | Change password |

### Buses (Public read, Admin write)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/buses` | List all buses |
| GET | `/api/buses/:id` | Get bus by ID |
| GET | `/api/buses/search?from=X&to=Y` | Search buses by route |
| POST | `/api/buses` | Create bus (Admin) |
| PATCH | `/api/buses/:id` | Update bus (Admin) |
| DELETE | `/api/buses/:id` | Delete bus (Admin) |

### Bookings (Authenticated)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my-bookings` | Get user's bookings |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |
| GET | `/api/bookings` | List all bookings (Admin) |

### Admin Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/auth/register` | Register admin |
| POST | `/api/admin/auth/login` | Admin login |
| GET | `/api/admin/users` | List all users (Admin) |
| PATCH | `/api/admin/users/:id` | Update user (Admin) |
| DELETE | `/api/admin/users/:id` | Delete user (Admin) |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

**Total: 23 API endpoints**

## Request/Response Format

All responses follow this format:

```json
{
  "success": true,
  "data": { },
  "message": "Optional message"
}
```

### Authentication Header

Protected routes require a Bearer token:

```
Authorization: Bearer <jwt_token>
```

### Example: Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "dob": "2000-01-01",
  "gender": "male",
  "phone": "1234567890",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### Example: Create Bus (Admin)

```bash
POST /api/buses
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Express Deluxe",
  "from": "Kathmandu",
  "to": "Pokhara",
  "departureTime": "06:00",
  "arrivalTime": "12:00",
  "price": 1500,
  "totalSeats": 40,
  "type": "AC Sleeper",
  "rating": 4.5
}
```

## Running Tests

```bash
npm test                # Run all tests
npm run test:watch      # Run in watch mode
npm run test:coverage   # Run with coverage report
```

### Test Structure

```
src/__tests__/
├── helpers/                    # Test utilities (auth tokens)
├── unit/
│   ├── utils/                  # HttpError tests
│   ├── dtos/                   # Zod validation tests
│   ├── middleware/              # Auth & authorization tests
│   └── services/               # Business logic tests
└── integration/
    ├── health.test.ts          # Health endpoint
    ├── auth.routes.test.ts     # Registration & login flows
    ├── bus.routes.test.ts      # Bus CRUD & search
    ├── booking.routes.test.ts  # Booking lifecycle
    ├── user.routes.test.ts     # Profile management
    └── admin.routes.test.ts    # Admin operations
```

Tests use **mongodb-memory-server** for an in-memory database — no external MongoDB needed to run tests.
