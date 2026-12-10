# Test Report — EventPulse (Event Ticket Booking System)

## 1. Summary

| Suite | Runner | Database / Environment | Suites | Tests Passed | Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Backend API & Integration** | Jest + Supertest | Real MongoDB (`event_booking_test`) | 4 | 46 / 46 | **PASS** |
| **Frontend Component Tests** | Vitest + React Testing Library | `jsdom` | 3 | 7 / 7 | **PASS** |
| **Total** | — | — | **7** | **53 / 53** | **ALL PASS** |

---

## 2. Backend Test Suite (`backend/npm test`)

Executed with `jest --runInBand --coverage --verbose` connected to local MongoDB (`mongodb://127.0.0.1:27017/event_booking_test`).

### Test Suites Breakdown

1. **`tests/auth.test.js` (12 passed)**
   - Registers standard user with JWT token and omits password field (`201`).
   - Rejects duplicate email registration case-insensitively (`409`).
   - Rejects missing or invalid registration fields (`400`).
   - Prevents unverified `role: "admin"` privilege escalation (`201`, assigned `'user'`).
   - Allows admin creation when valid `ADMIN_REGISTRATION_SECRET` is provided (`201`).
   - Logs in with valid credentials and returns JWT (`200`).
   - Rejects wrong password (`401`), unknown email (`401`), and missing credentials (`400`).
   - Rejects missing or invalid Bearer tokens on `GET /api/auth/me` (`401`) and returns user profile for valid tokens (`200`).

2. **`tests/events.test.js` (14 passed)**
   - Enforces JWT protection on `GET /api/events` and `GET /api/events/search` (`401`).
   - Enforces admin-only RBAC on `POST`, `PUT`, and `DELETE /api/events` (`403` for non-admin).
   - Creates events and enforces case-insensitive unique `eventCode` (`409`).
   - Rejects invalid negative price or decimal seat counts (`400`).
   - Returns only upcoming events sorted chronologically on `GET /api/events`.
   - Filters events via `GET /api/events/search` by `name`, `venue`, `category`, `minPrice`/`maxPrice`, and `startDate`/`endDate`.
   - Updates event details while preserving own `eventCode` and rejecting colliding `eventCode` (`409`).
   - Deletes events and returns `404` for non-existent IDs.

3. **`tests/bookings.test.js` (15 passed)**
   - Enforces JWT protection on `POST /api/events/:id/book` (`401`).
   - Atomically decrements `seatsAvailable`, creates confirmed booking record with `totalPrice` and `bookedAt` (`201`).
   - Preserves historical `totalPrice` at booking time even if admin later updates event price.
   - Rejects invalid ticket counts (`0`, negative, decimal, string, missing) without changing `seatsAvailable` (`400`).
   - Rejects over-capacity bookings without changing `seatsAvailable` (`400`).
   - Rejects booking for past events (`400`) and non-existent events (`404`).
   - Enforces admin-only `POST /api/events/:id/add-seats` and validates seat count (`403` / `400` / `200`).
   - Lists only the logged-in user's bookings populated with event metadata (`GET /api/bookings/me`).
   - Enforces owner-only cancellation (`403` for other users including admins).
   - Cancels confirmed future bookings and refunds `tickets` to `seatsAvailable` (`200`).
   - Prevents double-cancellation (`400`) and post-event cancellation (`400`).

4. **`tests/edgeCases.test.js` (5 passed)**
   - Verifies `GET /api/health` returns `200 ok`.
   - Verifies unknown routes return `404`.
   - Verifies invalid MongoDB ObjectIds return `400`.
   - Verifies invalid search query params (`minPrice=-10`, `startDate=not-a-date`) return `400`.
   - Verifies atomic concurrency safety when two users concurrently book 6 seats each on a 10-seat event (one succeeds `201`, one fails `400`, remaining seats = `4`).

### Backend Code Coverage Summary

```text
All files              |   91.09% Stmts |   74.22% Branch |   97.87% Funcs |   92.47% Lines
```

---

## 3. Frontend Test Suite (`frontend/npm test`)

Executed with `vitest run`:

1. **`src/tests/EventCard.test.jsx` (3 passed)** — Verifies "Book Tickets" enabled for available upcoming events, disabled ("Sold Out") when `seatsAvailable === 0`, and disabled ("Event Started") when event date is in the past.
2. **`src/tests/BookingCard.test.jsx` (3 passed)** — Verifies "Cancel Booking" visible/enabled for confirmed upcoming bookings, and hidden for cancelled or already-started bookings.
3. **`src/tests/SearchFilters.test.jsx` (1 passed)** — Verifies filter state updates and search form submission callbacks.
