# rizztix — Event Ticket Booking System (MERN TDD Kata)

rizztix is a full-stack **Event Ticket Booking System** built with the **MERN stack** (**MongoDB**, **Express.js**, **React**, **Node.js**) and **Tailwind CSS**, following strict **Test-Driven Development (TDD)** with a clear **Red-Green-Refactor** Git history and **SOLID** architecture.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS |
| **Database** | MongoDB (separate development `event_booking_db` & test `event_booking_test` databases) |
| **Frontend SPA** | React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React |
| **Motion & 3D** | GSAP + ScrollTrigger, Lenis Smooth Scroll, Three.js / React Three Fiber, Framer Motion |
| **Testing** | Jest + Supertest (Backend API, Unit & Concurrency), Vitest + React Testing Library (Frontend) |

---

## Key Features

### Backend REST API (Express + MongoDB + Mongoose)
- **JWT Authentication & Role-Based Access Control (RBAC)**:
  - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing and `jsonwebtoken` tokens.
  - Privilege-escalation protection prevents unauthorized self-assignment of the `admin` role unless a valid `ADMIN_REGISTRATION_SECRET` is provided.
  - All `/api/events/*` and `/api/bookings/*` routes are protected by Bearer JWT authentication.
- **Event Management & Search**:
  - Admin-only creation (`POST /api/events`), editing (`PUT /api/events/:id`), deletion (`DELETE /api/events/:id`), and seat replenishment (`POST /api/events/:id/add-seats`).
  - Case-insensitive unique `eventCode` enforcement (`409 Conflict` on duplicates).
  - Upcoming events listing (`GET /api/events`) excluding past events and sorted chronologically.
  - Multi-criteria search (`GET /api/events/search`) filtering by `name`, `venue`, `category`, keyword `q`, date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- **Atomic Ticketing & Cancellation Business Rules**:
  - Ticket counts must be positive whole numbers (`>= 1`) and cannot exceed `seatsAvailable`.
  - Past or already-started events cannot be booked.
  - Concurrency-safe atomic conditional decrement (`findOneAndUpdate` with `seatsAvailable >= tickets`) prevents overbooking under simultaneous requests.
  - Historical `totalPrice` (`price * tickets` at booking time) is persisted immutably in the `Booking` record alongside `bookedAt` and `status` (`confirmed` / `cancelled`).
  - Owner-only cancellation (`POST /api/bookings/:id/cancel`) permitted only before the event starts, atomically transitioning status to `cancelled`, preventing double cancellation, and returning tickets to `seatsAvailable`.

### Frontend SPA (React + Vite + Tailwind CSS + GSAP + Three.js + Lenis)
- **Cinematic Dark Luxury Design System**: Obsidian surfaces, electric violet & warm coral accents, `Plus Jakarta Sans` editorial typography, `JetBrains Mono`, and selective glassmorphism.
- **3D & Motion Experience**: Lazy-loaded **Three.js / React Three Fiber** floating 3D digital pass centerpiece in the hero, **GSAP + ScrollTrigger** staggered reveals, **Lenis** smooth scrolling, and **Framer Motion** modals & toast notifications (with `prefers-reduced-motion` support).
- **Authentication**: Split editorial Sign In & Registration views with demo credential quick-fill buttons (`Demo User` & `Demo Admin`).
- **Upcoming Events Discovery & Editorial Details (`/`, `/events/:id`)**: Hero stats, category vibe filters, multi-criteria search & range filters (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`), featured spotlight, image-led event cards, and a dedicated Event Details page with a sticky booking panel.
- **Smart Booking Modal**: Ticket quantity stepper with itemized summary; **Book** button automatically disables when an event is **Sold Out** or has **Already Started**.
- **Digital Pass Wallet (`My Bookings`)**: Filterable (`All`, `Confirmed`, `Cancelled`) digital ticket passes complete with deterministic QR entry pass stubs and **Cancel Booking** action on eligible upcoming confirmed bookings.
- **Admin Event Console**: Executive KPI strip and dark-glass inventory table to create events, edit details, add seats (`+Seats`), and delete events.

---

## Architecture & Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/          # Environment loader, security guard & Mongoose connection
│   │   ├── controllers/     # Thin HTTP handlers wrapped with asyncHandler
│   │   ├── middleware/      # JWT auth, role authorization, centralized error handler
│   │   ├── models/          # Mongoose schemas (User, Event, Booking)
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & atomic MongoDB operations
│   │   ├── utils/           # AppError, asyncHandler & shared validators
│   │   ├── app.js           # Express application setup
│   │   ├── server.js        # HTTP server entry point
│   │   └── seed.js          # Idempotent sample users & events seeder
│   └── tests/               # Jest + Supertest integration, concurrency & unit tests
├── frontend/
│   └── src/
│       ├── api/             # Axios client with JWT interceptor
│       ├── components/      # Reusable UI cards, filters, modals, QR pass, 3D hero
│       ├── context/         # AuthContext & ToastContext
│       ├── hooks/           # Lenis + GSAP ScrollTrigger smooth scroll hook
│       ├── pages/           # Login, Register, EventsDashboard, EventDetails, MyBookings, Admin
│       ├── tests/           # Vitest + React Testing Library component & workflow tests
│       └── utils/           # Category metadata & deterministic visual helpers
├── prompts/                 # Raw AI chat transcript
├── screenshots/             # Application screenshots
├── TEST_REPORT.md           # Full test & coverage summary
└── README.md
```

---

## API Endpoints Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch logged-in user profile |
| `GET` | `/api/events` | Authenticated | List all upcoming events |
| `GET` | `/api/events/search` | Authenticated | Search/filter events (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) |
| `POST` | `/api/events` | Admin only | Create a new event (`eventCode` must be unique) |
| `PUT` | `/api/events/:id` | Admin only | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin only | Delete an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book `{ "tickets": N }` for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin only | Add `{ "seats": N }` to an event |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel confirmed booking before event starts & refund seats |

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ (tested on v24.22.0)
- **npm** v9+
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking_db
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/event_booking_test
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
ADMIN_REGISTRATION_SECRET=your_admin_invite_secret
CORS_ORIGIN=http://localhost:5173
```

Seed sample users and events (optional but recommended for quick exploration):

```bash
npm run seed
```

**Seeded Demo Credentials:**
- **Demo User:** `user@rizztix.com` / `UserPassword123!`
- **Demo Admin:** `admin@rizztix.com` / `AdminPassword123!`

Start the backend server:

```bash
npm run dev
```
The API will be available at `http://localhost:5000`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:5000` automatically.

### 3. Running Tests

**Backend Jest + Supertest suite (against real MongoDB `MONGODB_URI_TEST`):**
```bash
cd backend
npm test
```

**Frontend Vitest + React Testing Library suite:**
```bash
cd frontend
npm test
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the complete test execution breakdown and coverage metrics (**89/89 tests passing** across backend & frontend, **97.61% backend line coverage**).

---

## Screenshots

### Sign In (Editorial Layout & Seeded Demo Quick-Fill)
![Login Page](./screenshots/01-login.png)

### Hero Spotlight, Search & Category Discovery
![Events Dashboard](./screenshots/02-events-dashboard.png)

### Upcoming Lineup & Event Cards
![Events Discovery Grid](./screenshots/02b-events-discovery-grid.png)

### Editorial Event Details & Sticky Booking Panel
![Event Details](./screenshots/06-event-details.png)

### Ticket Booking Modal
![Book Tickets Modal](./screenshots/03-book-modal.png)

### Digital Ticket Passes & Cancellation
![My Bookings](./screenshots/04-my-bookings.png)

### Admin Event Console
![Admin Console](./screenshots/05-admin-console.png)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant during development, test expansion, UI styling refinement, and code auditing.

### How I Directed & Used AI
- **Architecture & Domain Modeling (Developer-Led):** I defined the MERN layered architecture (`routes → controllers → services → models`), MongoDB schemas, RBAC boundaries, and business invariants (atomic seat reservation via `findOneAndUpdate`, historical `totalPrice` snapshots, and owner-only cancellation) based on the kata specification, using AI to accelerate initial boilerplate and repetitive CRUD wiring.
- **TDD Workflow (Red–Green–Refactor):** I enforced writing failing tests against a real local MongoDB test database (`MONGODB_URI_TEST`) before implementing endpoints, and later used AI to help brainstorm additional unit tests (`validators`, `errorMiddleware`, `authMiddleware`, compensating rollback, and inverted search range validation) to raise backend line coverage to **97.61%**.
- **Frontend UI & Motion Polish:** I used AI to speed up Tailwind component markup, GSAP/Lenis integration, and Vitest component tests (`BookModal`, `ProtectedRoute`, `LoginPage`), while manually reviewing responsive behavior, typography clipping, and UI contracts.

### Manual Reviews, Limitations Found & Fixes Applied
AI-generated code was never accepted blindly; every change was verified against real MongoDB, Jest/Vitest suites, and live browser tests:
1. **Security Hardening:** AI's initial `env.js` configuration silently fell back to a hardcoded `JWT_SECRET`; during audit I added `assertSecureProductionConfig` (via TDD) so production startups fail fast without an explicit secret, and replaced dev secrets in `backend/.env`.
2. **Search Edge Cases:** Initial search filtering accepted inverted ranges (`minPrice > maxPrice`, `startDate > endDate`) and returned empty arrays silently; I added explicit `400` validation tests first and updated `buildEventSearchFilter` to reject invalid ranges clearly.
3. **Typography & Layout Review:** Visual inspection caught clipped lowercase `g` descenders with the initial `Syne` display font and overlapping hero elements; switching to `Plus Jakarta Sans` with proper line heights and re-aligning the hero spotlight card resolved the visual defects.

### Reflection
Pairing with AI within a strict TDD loop sped up scaffolding and test enumeration while keeping design control in my hands. Writing failing tests before implementation and performing an independent post-build audit ensured high reliability, clean SOLID separation, and zero unverified assumptions.
