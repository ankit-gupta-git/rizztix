# EventPulse — Event Ticket Booking System (MERN TDD Kata)

EventPulse is a full-stack **Event Ticket Booking System** built with the **MERN stack** (**MongoDB**, **Express.js**, **React**, **Node.js**) and **Tailwind CSS**, following strict **Test-Driven Development (TDD)** with a clear **Red-Green-Refactor** Git history and **SOLID** architecture.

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
- **Cinematic Dark Luxury Design System**: Obsidian surfaces, electric violet & warm coral accents, `Syne` display typography, `Plus Jakarta Sans`, `JetBrains Mono`, and selective glassmorphism.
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
│   │   ├── config/          # Environment loader & Mongoose connection
│   │   ├── controllers/     # Thin HTTP request/response handlers
│   │   ├── middleware/      # JWT auth, role authorization, centralized error handler
│   │   ├── models/          # Mongoose schemas (User, Event, Booking)
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & atomic MongoDB operations
│   │   ├── utils/           # AppError & shared validation helpers
│   │   ├── app.js           # Express application setup
│   │   ├── server.js        # HTTP server entry point
│   │   └── seed.js          # Idempotent sample users & events seeder
│   └── tests/               # Jest + Supertest integration & concurrency tests
├── frontend/
│   └── src/
│       ├── api/             # Axios client with JWT interceptor
│       ├── components/      # Reusable UI cards, filters, modals, Navbar
│       ├── context/         # AuthContext (token persistence & session hydration)
│       ├── pages/           # Login, Register, EventsDashboard, MyBookings, AdminDashboard
│       └── tests/           # Vitest + React Testing Library component tests
├── docs/screenshots/        # Application screenshots
├── prompts/                 # Raw AI chat transcript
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

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking_db
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/event_booking_test
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
ADMIN_REGISTRATION_SECRET=INCUBYTE_ADMIN_2026
CORS_ORIGIN=http://localhost:5173
```

Seed sample users and events (optional but recommended for quick exploration):

```bash
npm run seed
```

**Seeded Demo Credentials:**
- **Demo User:** `user@eventpulse.com` / `UserPassword123!`
- **Demo Admin:** `admin@eventpulse.com` / `AdminPassword123!`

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

See [TEST_REPORT.md](./TEST_REPORT.md) for the complete test execution breakdown and coverage metrics (53/53 tests passing, 92.47% backend line coverage).

---

## Screenshots

### Sign In (with Seeded Demo Quick-Fill)
![Login Page](./docs/screenshots/01-login.png)

### Upcoming Events Dashboard & 3D Hero
![Events Dashboard](./docs/screenshots/02-events-dashboard.png)

### Discovery Lineup & Event Cards
![Events Discovery Grid](./docs/screenshots/02b-events-discovery-grid.png)

### Editorial Event Details & Sticky Booking Panel
![Event Details](./docs/screenshots/06-event-details.png)

### Ticket Booking Modal
![Book Tickets Modal](./docs/screenshots/03-book-modal.png)

### Digital Ticket Passes & Cancellation
![My Bookings](./docs/screenshots/04-my-bookings.png)

### Admin Event Console
![Admin Console](./docs/screenshots/05-admin-console.png)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google Deepmind Agentic AI Assistant)** powered by **Gemini**: Used as a pair-programming partner across backend TDD, frontend React/Tailwind implementation, automated verification, and documentation.

### How I Used AI
1. **Architecture & Requirements Breakdown**: Analyzed the TDD Kata specification to map every endpoint, RBAC rule, and edge case (such as atomic seat reservation, historical price snapshots, and owner-only cancellation) into clean Mongoose models and SOLID service layers.
2. **Test-Driven Development (Red-Green-Refactor)**:
   - Directed the AI to write failing Jest + Supertest integration tests first for Auth, Events, and Bookings against a real local MongoDB instance (`RED` commits), verify failures, and only then implement the models, services, controllers, and routes (`GREEN` commits).
   - Used AI to identify concurrency and validation edge cases (e.g., simultaneous bookings competing for limited seats, case-insensitive `eventCode` collisions, and invalid ObjectId parameters), extracting shared utilities into `backend/src/utils/validators.js` during the `REFACTOR` phase.
3. **Frontend UI & Component Testing**: Collaborated with AI to design and implement the React + Tailwind CSS SPA (`EventCard`, `SearchFilters`, `BookModal`, `MyBookingsPage`, `AdminDashboard`) and corresponding Vitest + React Testing Library unit tests.
4. **End-to-End Verification**: Automated headless browser verification against the running Express + MongoDB + Vite stack to confirm UI flows and capture screenshots.

### Reflection on AI Impact
Using AI within a strict TDD workflow significantly accelerated boilerplate creation and allowed me to focus on domain invariants, concurrency safety, and user experience. Writing failing tests before generating implementation code acted as a strong guardrail—every AI-generated service method and endpoint had to satisfy concrete behavioral assertions against a real MongoDB database rather than mocked assumptions. Reviewing each diff and enforcing Red-Green-Refactor commits ensured complete ownership, clean separation of concerns, and high confidence in the final deliverable.
