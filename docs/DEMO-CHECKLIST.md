# Demo and verification checklist

## Before submission
- [ ] README follows the original numbered headings, lists all five members and actual tutorial groups, and contains installation instructions and actual schemas.
- [ ] Backend installs with npm install and starts on port 3000 with npm start.
- [ ] GET /api/health returns HTTP 200 and {"status":"ok"}.
- [ ] Frontend installs and runs with npm run dev; home page contains #project-name with Cinematko.
- [ ] .env.example has blank MONGODB_URI and JWT_SECRET; .env is not tracked.
- [ ] All feature data comes from the API. Clean database starts without required seed data.
- [ ] Test on narrow mobile screen and desktop.
- [ ] All five team members have their actual own frontend/backend commits on main.
- [ ] Compare approved plan with actual functionality; confirm multiple reviews with TA since previous README had a unique index.

## Manual demo
1. Register customer A; confirm successful login, bcrypt hash in User password field, and 401 for a wrong password.
2. Register customer B and administrator separately; promote the admin with `npm run admin -- email`.
3. Admin: add a movie, add a cinema, create a future showtime, edit its price before bookings. Create disposable records and remove them to demonstrate CRUD.
4. Customer A: browse/search movies, open details, filter and compare showtimes, pick two seats, confirm. My Bookings shows the confirmed ticket and correct total. Atlas shows Booking and seats reserved.
5. Customer B: inspect same showtime; selected seats should now be unavailable.
6. Customer A: cancel their booking. Status changes to cancelled. Refresh Customer B's seat map and confirm seats are available again. Attempt cancellation twice; backend should reject.
7. Customer A: submit two reviews for the same movie, e.g. 5 and 3. Count should be 2, average 4.0. Edit one and see the changed average. Delete one and see the count drop.
8. Customer B: see A's reviews but cannot edit or delete them. Backend also rejects requests for A's IDs.
9. Log out; browsing still works, booking and My Bookings redirect to login; admin routes reject customer requests.
10. Take screenshots/recordings of each use case in case the live presentation fails.

## Automated checks
- `backend/npm test` (run `npm test` from backend/): health endpoint, password hashing, model validation, seat layout and Cairo time.
- `npm run test:integration` from backend/ with TEST_MONGODB_URI configured: uses an isolated temporary database to test all five use cases including concurrent booking and review ownership.
- `npm run build` from frontend/: validates the frontend compilation.
