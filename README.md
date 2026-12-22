# EyeROV Equipment Tracker

A full-stack, real-time underwater robotics (ROV) equipment management application built for EyeROV's R&D operations. Operators and engineers can register, authenticate, manage equipment inventory, update operational statuses, and observe live updates across all connected browser sessions via Socket.IO.

---

## 1. Project Overview

EyeROV Equipment Tracker provides a centralized, responsive dashboard and REST + WebSocket backend for tracking subsea robotics hardware (cameras, thrusters, sensors, batteries, communication links, and topside controllers). Every status change or inventory mutation is persisted to MongoDB and broadcast immediately to all authenticated browser tabs.

## 2. Problem Statement

EyeROV's underwater robots are operated remotely, so R&D teams and field operators depend on fast, reliable web applications for equipment readiness, live status tracking, and inventory records. This application solves that by pairing a clean, role-protected REST API with authenticated Socket.IO real-time synchronization.

## 3. Features

- **Full Equipment Lifecycle (CRUD)**: Create, list, view details, edit, update status, and delete equipment items (`name`, `type`, `status`, `createdBy`, `createdAt`, `updatedAt`).
- **Real-Time Multi-Tab Synchronization**: Instantaneous Socket.IO broadcasts (`equipment:created`, `equipment:updated`, `equipment:statusChanged`, `equipment:deleted`) with automatic TanStack Query cache synchronization and `LIVE` / `RECONNECTING` / `OFFLINE` connection status indicator.
- **Authentication & Role-Based Access Control (RBAC)**:
  - JWT authentication with `HttpOnly` cookies + `Bearer` token support.
  - `ADMIN`: Full CRUD + Delete access (create, edit, update status, delete).
  - `OPERATOR`: View equipment and update operational status (`PATCH /api/equipment/:id/status`).
- **Search, Filtering, Sorting & Pagination**: Server-side search by name/type, filtering by `status` and `type`, sorting by `updatedAt`, `createdAt`, or `name`, and paginated results.
- **Industrial ROV Dashboard**: Summary cards (Total, Operational, Under Maintenance, Faulty), recently updated feed, skeleton loaders, empty/error states, and toast notifications.
- **Dockerized Deployment**: Production-ready multi-stage Dockerfiles and `docker-compose.yml` with MongoDB persistence and service health checks.

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Socket.IO Client, React Hook Form, Zod, Lucide React, Axios |
| **Backend** | Node.js, Express, TypeScript, MongoDB, Mongoose, Socket.IO, JWT, bcryptjs, Zod, Helmet, CORS, Morgan, Express Rate Limit |
| **DevOps & Testing** | Docker, Docker Compose, Vitest, Supertest, React Testing Library |

## 5. Architecture Overview

```mermaid
flowchart LR
    BrowserA["Browser Tab A (React + TanStack Query)"]
    BrowserB["Browser Tab B (React + TanStack Query)"]
    Nginx["Nginx / Vite Proxy"]
    API["Express REST API + Auth Middleware"]
    Socket["Socket.IO Server (Authenticated Rooms)"]
    Mongo[("MongoDB 7.0")]

    BrowserA -- "HTTP REST (Cookie/JWT)" --> Nginx
    BrowserB -- "WebSocket (Socket.IO)" --> Nginx
    Nginx --> API
    Nginx --> Socket
    API -- "Mongoose ODM" --> Mongo
    API -- "Emit after DB commit" --> Socket
    Socket -- "equipment:created / updated / statusChanged / deleted" --> BrowserA
    Socket -- "equipment:created / updated / statusChanged / deleted" --> BrowserB
```

## 6. Project Directory Structure

```text
EyeRov/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment validation (env.ts) & MongoDB connection (db.ts)
│   │   ├── controllers/     # HTTP request/response handlers
│   │   ├── middleware/      # Auth, RBAC, Zod validation, centralized error handling
│   │   ├── models/          # Mongoose schemas (User, Equipment)
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & initial seed service
│   │   ├── sockets/         # Authenticated Socket.IO server & event emitter
│   │   ├── types/           # Shared TypeScript interfaces & enums
│   │   ├── utils/           # ApiError, asyncHandler, JWT helpers
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.ts           # Express app configuration
│   │   └── server.ts        # HTTP + Socket.IO server entrypoint
│   ├── tests/               # Backend integration & Socket.IO tests
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components & modals
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── hooks/           # TanStack Query hooks & useEquipmentSocket
│   │   ├── layouts/         # DashboardLayout with live connection indicator
│   │   ├── pages/           # Login, Register, Dashboard, Equipment, EquipmentDetail
│   │   ├── routes/          # ProtectedRoute guard
│   │   ├── services/        # Axios client & Socket.IO client factory
│   │   ├── tests/           # Frontend component & validation tests
│   │   ├── types/           # Frontend TypeScript types
│   │   └── utils/           # Status metadata & date formatters
│   ├── vercel.json            # Vercel SPA rewrite configuration
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## 7. Database Schema

### `User` Collection
- `_id`: `ObjectId`
- `name`: `String` (required, 2–80 chars)
- `email`: `String` (required, unique, lowercase, indexed)
- `password`: `String` (bcrypt hashed, `select: false`)
- `role`: `Enum` (`ADMIN` | `OPERATOR`, default `OPERATOR`)
- `createdAt`, `updatedAt`: `Date`

### `Equipment` Collection
- `_id`: `ObjectId`
- `name`: `String` (required, 2–120 chars, text-indexed)
- `type`: `String` (required: `Camera`, `Thruster`, `Sensor`, `Battery`, `Communication`, `Controller`, `Other`)
- `status`: `Enum` (`OPERATIONAL` | `UNDER_MAINTENANCE` | `FAULTY` | `DECOMMISSIONED`)
- `createdBy`: `ObjectId` ref `User` (required)
- `createdAt`, `updatedAt`: `Date` (indexed)

## 8. API Documentation

All equipment endpoints require authentication (`HttpOnly` cookie or `Authorization: Bearer <token>`).

### Authentication Endpoints
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT cookie + token
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Retrieve currently authenticated user

### Equipment Endpoints
- `GET /api/equipment?search=&status=&type=&sortBy=updatedAt&sortOrder=desc&page=1&limit=10`
- `GET /api/equipment/:id`
- `POST /api/equipment` (`ADMIN` only)
- `PATCH /api/equipment/:id` (`ADMIN` only)
- `PATCH /api/equipment/:id/status` (`ADMIN`, `OPERATOR`)
- `DELETE /api/equipment/:id` (`ADMIN` only)

#### Example Request: Update Equipment Status
```bash
curl -X PATCH http://localhost:4000/api/equipment/6768a1b2c3d4e5f60718293a/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{"status": "UNDER_MAINTENANCE"}'
```

#### Example Response
```json
{
  "success": true,
  "message": "Equipment status updated successfully",
  "data": {
    "_id": "6768a1b2c3d4e5f60718293a",
    "name": "Waterlinked DVL A50 Velocity Sensor",
    "type": "Sensor",
    "status": "UNDER_MAINTENANCE",
    "createdBy": {
      "_id": "6768a1b2c3d4e5f607182900",
      "name": "R&D Lead Admin",
      "email": "admin@eyerov.com",
      "role": "ADMIN"
    },
    "createdAt": "2026-12-22T18:00:00.000Z",
    "updatedAt": "2026-12-22T18:05:12.000Z"
  }
}
```

## 9. WebSocket Event Documentation

Socket.IO connections are authenticated during the handshake using either the `eyerov_token` `HttpOnly` cookie or `socket.handshake.auth.token`.

| Event | Trigger | Payload |
| --- | --- | --- |
| `equipment:created` | `POST /api/equipment` | Created `Equipment` JSON object |
| `equipment:updated` | `PATCH /api/equipment/:id` | Updated `Equipment` JSON object |
| `equipment:statusChanged` | `PATCH /api/equipment/:id/status` | Updated `Equipment` JSON object |
| `equipment:deleted` | `DELETE /api/equipment/:id` | `{ "id": "<equipmentId>" }` |

## 10. Environment Variables

See `.env.example` for all configurable variables:

- `PORT` (default `4000`)
- `NODE_ENV` (`development` | `production` | `test`)
- `MONGODB_URI` (default `mongodb://localhost:27017/eyerov_equipment`)
- `JWT_SECRET` (min 16 characters)
- `JWT_EXPIRES_IN` (default `7d`)
- `ADMIN_REGISTRATION_KEY` (secret key required to register an `ADMIN` account; default `eyerov-admin-secret-2026` in dev)
- `CORS_ORIGIN` (default `http://localhost:5173`)
- `COOKIE_SECURE` (`false` for local HTTP, `true` for HTTPS)
- `VITE_API_URL` (default `http://localhost:4000/api`)
- `VITE_SOCKET_URL` (default `http://localhost:4000`)

## 11. Local Development Setup

### Prerequisites
- Node.js 20+
- MongoDB 7.0 running on `localhost:27017`

### Steps
```bash
# 1. Copy environment variables
cp .env.example backend/.env

# 2. Install dependencies
npm --prefix backend install
npm --prefix frontend install

# 3. Start backend (port 4000) and frontend (port 5173) in separate terminals
npm run dev:backend
npm run dev:frontend
```

### Seeded Demo Accounts
On first startup against an empty database, the backend seeds sample ROV equipment and two demo accounts:
- **Admin**: `admin@eyerov.com` / `AdminPassword123!`
- **Operator**: `operator@eyerov.com` / `OperatorPassword123!`

## 12. Docker Setup

Start the full stack (MongoDB + Backend + Frontend) with a single command:

```bash
docker compose up --build
```

- Frontend UI: `http://localhost:3000`
- Backend API: `http://localhost:4000/api/health`
- MongoDB data persists across restarts via the `mongo_data` Docker volume.

## 13. Authentication Flow

1. User logs in via `POST /api/auth/login` or registers via `POST /api/auth/register`.
2. Backend verifies credentials with `bcryptjs`, signs a JWT, sets an `HttpOnly`, `SameSite=Lax` cookie (`eyerov_token`), and returns the user profile and token.
3. Frontend persists session state via `GET /api/auth/me` on reload and authenticates Socket.IO connections with the active JWT.
4. `POST /api/auth/logout` clears the session cookie and disconnects the socket.

## 14. Testing Instructions

### Automated Tests
```bash
# Backend integration & Socket.IO tests (requires local MongoDB on port 27017)
npm run test:backend

# Frontend component & validation tests
npm run test:frontend
```

### Manual Real-Time Verification
1. Open two separate browser windows (e.g., Chrome normal + Incognito) at `http://localhost:5173` (or `http://localhost:3000` in Docker).
2. Log in to both sessions (e.g., Admin in Window A, Operator in Window B).
3. Navigate to `/equipment` in both windows and confirm both show the green `LIVE` indicator.
4. Change an item's status in Window A; observe Window B update immediately without refreshing.
5. Repeat for adding, editing, and deleting equipment.

## 15. Screenshots

> _Add screenshots or a 2–3 minute walkthrough video link here before final submission._

## 16. Future Improvements

- Equipment maintenance audit log / status history timeline per item.
- CSV/PDF fleet readiness export for pre-dive checklists.
- Refresh token rotation and user management panel for Admins.
