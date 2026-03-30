# ⚡ EV Charging System

A full-stack Electric Vehicle Charging Station Management System built as a DBMS project. Features real-time session tracking, reservations, analytics, and an interactive station map — backed by a MySQL database with advanced stored procedures, triggers, and views.

---

## 📁 Project Structure

```
EV CHARGING SYSTEM/
├── backend/              # Node.js + Express REST API
│   ├── routes/           # Route handlers (auth, stations, reservations, …)
│   ├── db.js             # MySQL connection pool
│   ├── server.js         # Express app entry point
│   └── .env              # Environment variables (not committed)
│
├── frontend/             # React + Vite SPA
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route-level page components
│   │   ├── context/      # React context providers (Auth, etc.)
│   │   ├── utils/        # Helper functions
│   │   └── lib/          # Shared utilities / shadcn helpers
│   └── index.html
│
└── db/                   # SQL scripts (schema, seed data, migrations)
    ├── init.sql
    ├── phase2_schema.sql
    ├── phase3_analytics.sql
    ├── phase4_dbms_improvements.sql
    ├── phase5_vehicles.sql
    ├── phase7_active_tracking.sql
    └── …
```

---

## 🚀 Features

| Module | Details |
|---|---|
| **Authentication** | JWT-based login & registration with bcrypt password hashing |
| **Stations & Ports** | Browse stations on an interactive Leaflet map; real-time port availability |
| **Reservations** | Book, view, and cancel charging port reservations |
| **Active Sessions** | Real-time charging session tracking with live energy & cost updates |
| **Vehicle Management** | Add and manage personal EV vehicles |
| **Favorites** | Save and quick-access preferred stations |
| **Reviews** | Rate and review charging stations |
| **Analytics** | Usage trends, revenue charts, and admin dashboard (Recharts) |
| **Admin Panel** | Station/port management, user oversight |

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** MySQL 8 (via `mysql2`)
- **Auth:** JSON Web Tokens (`jsonwebtoken`) + `bcrypt`
- **Other:** `cors`, `dotenv`, `nodemon` (dev)

### Frontend
- **Framework:** React 19 + Vite 7
- **Styling:** Tailwind CSS 4
- **UI Components:** shadcn/ui + Radix UI
- **Routing:** React Router DOM 7
- **Maps:** Leaflet + React-Leaflet
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Font:** Geist Variable

### Database
- **Advanced features:** Stored Procedures, Triggers, Views, Indexes
- **SQL phases:** Incremental schema migrations across 7 phases

---

## ⚙️ Getting Started

### Prerequisites
- Node.js ≥ 18
- MySQL 8+

### 1. Database Setup

```bash
mysql -u root -p < db/init.sql
mysql -u root -p ev_charging < db/phase2_schema.sql
mysql -u root -p ev_charging < db/phase3_analytics.sql
mysql -u root -p ev_charging < db/phase4_dbms_improvements.sql
mysql -u root -p ev_charging < db/phase5_vehicles.sql
mysql -u root -p ev_charging < db/phase7_active_tracking.sql
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ev_charging
JWT_SECRET=your_jwt_secret
PORT=3001
```

```bash
# Development (with auto-reload)
npx nodemon server.js

# Production
node server.js
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `GET` | `/api/stations` | List all charging stations |
| `GET` | `/api/stations/:id` | Station details & port availability |
| `GET` | `/api/reservations` | Get user reservations |
| `POST` | `/api/reservations` | Create a reservation |
| `DELETE` | `/api/reservations/:id` | Cancel a reservation |
| `GET` | `/api/sessions` | Get charging sessions |
| `POST` | `/api/sessions/start` | Start a charging session |
| `POST` | `/api/sessions/end` | End a charging session |
| `GET` | `/api/vehicles` | Get user vehicles |
| `POST` | `/api/vehicles` | Add a vehicle |
| `GET` | `/api/favorites` | Get favorite stations |
| `POST` | `/api/favorites` | Add a favorite |
| `DELETE` | `/api/favorites/:id` | Remove a favorite |
| `GET` | `/api/reviews/:stationId` | Get station reviews |
| `POST` | `/api/reviews` | Submit a review |
| `GET` | `/api/analytics` | Usage analytics (admin) |

---

## 🗄️ Database Schema (Highlights)

- **Users** — authentication, profile
- **Stations** — location (lat/lng), name, address, rating
- **Ports** — charging type, power (kW), status, belongs to a station
- **Reservations** — user ↔ port ↔ time slot
- **ChargingSessions** — real-time tracking, energy delivered, cost
- **Vehicles** — user's registered EVs
- **Favorites** — user ↔ station many-to-many
- **Reviews** — rating + comment per station per user
- **Analytics Views** — pre-computed revenue and usage aggregates

---

## 📜 License

This project was developed as a 2nd-year DBMS course project.
