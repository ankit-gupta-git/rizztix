# Test Report — rizztix (Event Ticket Booking System)

## 1. Summary

| Suite | Runner | Database / Environment | Suites | Tests Passed | Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Backend API, Service & Unit** | Jest + Supertest | Real MongoDB (`event_booking_test`) | 9 | 74 / 74 | **PASS** |
| **Frontend Component & Workflow** | Vitest + React Testing Library | `jsdom` | 6 | 15 / 15 | **PASS** |
| **Total** | — | — | **15** | **89 / 89** | **ALL PASS** |

---

## 2. Backend Test Suite (`backend/npm test`)

Executed with `jest --runInBand --coverage --verbose` connected to local MongoDB (`mongodb://127.0.0.1:27017/event_booking_test`).

### Integration & Concurrency Suites (46 tests)
1. **`tests/auth.test.js` (12 passed)** — Registration, duplicate email `409`, validation `400`, privilege-escalation prevention, admin registration with `ADMIN_REGISTRATION_SECRET`, login `200`/`401`/`400`, Bearer JWT `GET /api/auth/me`.
2. **`tests/events.test.js` (14 passed)** — JWT protection, admin-only RBAC (`403`), unique case-insensitive `eventCode` (`409`), upcoming sorting, multi-criteria search (`name`, `venue`, `category`, `minPrice`/`maxPrice`, `startDate`/`endDate`), update & delete (`404`).
3. **`tests/bookings.test.js` (15 passed)** — Atomic seat deduction, historical `totalPrice` snapshot, ticket count validation (`0`, negative, float, string, over-capacity), past-event rejection, admin `add-seats`, user bookings listing, owner-only cancellation (`403`), seat refund, double-cancel & post-start cancellation blocks.
4. **`tests/edgeCases.test.js` (8 passed)** — Health check, unknown routes (`404`), malformed ObjectId (`400`), invalid/inverted search ranges (`minPrice > maxPrice`, `startDate > endDate`), keyword `q` search, admin `includePast=true`, empty `eventCode` update (`400`), and concurrent booking race-condition safety (`Promise.all`).

### Unit Suites (25 tests)
5. **`tests/unit/validators.test.js` (11 passed)** — `assertValidObjectId`, `assertPositiveWholeNumber`, `escapeRegex`, `parseOptionalNonNegativeNumber`, `parseOptionalDate`.
6. **`tests/unit/errorMiddleware.test.js` (6 passed)** — `notFoundHandler`, Mongoose `ValidationError` (`400`), `CastError` (`400`), Mongo `11000` (`409`), `500` fallback, and dev-only stack trace exposure.
7. **`tests/unit/authMiddleware.test.js` (4 passed)** — Empty Bearer token, deleted user with valid JWT (`401`), missing `req.user` (`401`), allowed role pass-through.
8. **`tests/unit/bookingService.test.js` (2 passed)** — Compensating seat rollback on `Booking.create` failure, `404` when cancelling after associated event deletion.
9. **`tests/unit/envConfig.test.js` (2 passed)** — Production `JWT_SECRET` guard (`assertSecureProductionConfig`).

### Backend Code Coverage Summary

```text
All files              |   96.39% Stmts |   82.23% Branch |   100% Funcs |   97.61% Lines
```
- `controllers/`: **100%** statements, branches, functions, lines
- `middleware/`: **100%** statements, functions, lines
- `routes/`: **100%** statements, branches, functions, lines

---

## 3. Frontend Test Suite (`frontend/npm test`)

Executed with `vitest run`:

1. **`src/tests/EventCard.test.jsx` (3 passed)** — Book button enabled for upcoming open events, disabled (`Sold Out`) at `0` seats, disabled (`Event Started`) for past dates.
2. **`src/tests/BookingCard.test.jsx` (3 passed)** — `Cancel Booking` visible for confirmed upcoming bookings and hidden when cancelled or started.
3. **`src/tests/SearchFilters.test.jsx` (1 passed)** — Search input state and form submission callbacks.
4. **`src/tests/BookModal.test.jsx` (2 passed)** — Ticket stepper bounds, live total math, submit payload, and error message display.
5. **`src/tests/ProtectedRoute.test.jsx` (4 passed)** — Loading state, unauthenticated redirect to `/login`, non-admin redirect from admin routes, authorized render.
6. **`src/tests/LoginPage.test.jsx` (2 passed)** — Demo quick-fill login flow and invalid-credentials error banner.
