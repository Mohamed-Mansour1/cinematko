# Cinematko — step-by-step learning guide

This is a full-stack course project reference implementation. The course requires each student to build, understand, test and commit their own frontend and backend contribution. Do not have one person push the whole project under everyone else's names or claim unearned authorship. Read your assigned files, implement and explain improvements, then commit your own work.

## Step 1 — Understand the big picture

- React displays a page and handles what a user clicks.
- React calls an HTTP API (GET, POST, PUT, PATCH, DELETE).
- Express routes match the request to a controller. Protected routes first run middleware.
- The controller checks input and permission, then uses a Mongoose model to read/write MongoDB.
- The controller sends JSON back. React updates its state and re-renders.

Example: submit a review → POST /api/reviews → requireAuth → createReview → Review.create → MongoDB → HTTP 201 → reload Reviews component.

## Step 2 — Copy into the correct Git folder

Extract the ZIP outside the clone first. Compare the included README with the approved version in your cloned repository (the draft was based on the public README, but local changes might be newer). Copy backend/, frontend/, docs/ and .gitignore to the cloned folder. Merge the README, preserving all headings and filling in the five tutorial groups. The final structure should be:

```
cinematko/
  README.md
  .gitignore
  backend/
    .env.example
    app.js
    server.js
    db.js
    package.json
    package-lock.json
    models/
    controllers/
    routes/
    middleware/
    scripts/
    utils/
    tests/
  frontend/
    package.json
    package-lock.json
    vite.config.js
    index.html
    src/
      main.jsx
      App.jsx
      api.js
      AuthContext.jsx
      components/
      pages/
      styles.css
  docs/
```

Do not create a second Git repository inside the clone. Do not copy node_modules or .env into Git.

## Step 3 — Create the Atlas database

1. In MongoDB Atlas, create or select a cluster (free tier is sufficient for the course demonstration).
2. In database access, create a database user with read/write access for your project database, and use a strong password. This is separate from the website's users.
3. In network access, allow your current public IP address. Each teammate may have to allow their own IP. Do not expose the database to all addresses just for convenience.
4. Choose Connect / Drivers and copy the MongoDB connection string. Replace its password placeholder and include the database name cinematko before the question mark. Special characters in the password may need URL encoding.
5. In VS Code, open the backend folder terminal and run:

```powershell
npm install
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use the printed value as JWT_SECRET, and the Atlas URI as MONGODB_URI in backend/.env. Neither secret belongs in the README or GitHub. Never send these secrets in chat.

## Step 4 — Start the backend

In backend/:

```powershell
npm start
```

Open http://localhost:3000/api/health. Expected: {"status":"ok"}. If it fails, check whether Node is installed, port 3000 is free, the Atlas password is correct, and the current IP is allowed.

Understand files in this order:
- server.js: loads environment variables with dotenv, validates the JWT secret, connects MongoDB, starts Express on port 3000.
- db.js: mongoose.connect reads the URI from environment variables.
- app.js: sets up JSON parsing, CORS, the health endpoint, route prefixes and centralized errors.
- models: each Schema defines fields and data constraints.
- routes: each router matches an HTTP method and URL.
- controllers: functions perform each action and return JSON.
- middleware/auth.js: extracts Bearer token, verifies JWT, fetches the user from MongoDB, checks their role.
- middleware/errors.js: turns validation, bad ID and other exceptions into meaningful HTTP status responses.

## Step 5 — Start the frontend

Open a second terminal at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local address Vite shows (usually http://localhost:5173). Leave both terminals running. The home page must show Cinematko inside #project-name.

Read these files:
- index.html has the root DOM element.
- main.jsx mounts React inside BrowserRouter and AuthProvider.
- App.jsx declares URL-to-page mappings with React Router.
- api.js sends requests to /api, serializes the body to JSON and adds the token.
- vite.config.js forwards /api to the backend port 3000.
- AuthContext.jsx stores the logged-in user, calls register/login and restores the session.
- ProtectedRoute.jsx redirects an anonymous user to login and blocks non-admins from the Admin page.
- styles.css holds responsive design and the cinema seat map layout.

## Step 6 — Populate MongoDB (optional)

The database starts empty. MongoDB creates collections as data is added. There are six collections/models: users, movies, cinemas, showtimes, bookings, reviews.

Run npm run seed inside backend/ to add fictional movie/cinema information and future screenings. The seed code writes through Mongoose. All movie listings in React come from the API, not from hard-coded page arrays.
Alternatively, register an admin account, promote it via npm run admin -- your-email@example.com, log in again and create movies, cinemas and screenings through the dashboard.

## Step 7 — Work through the five use cases

| Use case | Backend files | Frontend files |
| --- | --- | --- |
| 1 Registration & Login | models/User.js, controllers/authController.js, routes/authRoutes.js, middleware/auth.js | pages/AuthPage.jsx, AuthContext.jsx, components/ProtectedRoute.jsx |
| 2 Ticket Booking | models/Showtime.js, models/Booking.js, controllers/catalogController.js, createBooking in controllers/bookingController.js, routes/catalogRoutes.js, routes/bookingRoutes.js | pages/Home.jsx, MovieDetails.jsx, Cinemas.jsx, BookSeats.jsx, components/MovieCard.jsx |
| 3 Manage & Cancel Bookings | getMyBookings and cancelBooking in controllers/bookingController.js, corresponding bookingRoutes.js lines | pages/MyBookings.jsx |
| 4 Administration | controllers/adminController.js, routes/adminRoutes.js, models/Movie.js, models/Cinema.js, models/Showtime.js | pages/Admin.jsx |
| 5 Ratings & Reviews | models/Review.js, controllers/reviewController.js, routes/reviewRoutes.js | components/Reviews.jsx, integration in pages/MovieDetails.jsx |

Shared infrastructure files (server, database, app routing, styles, API helper) are team work. Review shared changes rather than overwriting them.

### UC1: Registration and login

Register → authRoutes POST /register → register controller → validate fields → check duplicate email → bcrypt.hash → User.create → jwt.sign → token and public user. Login selects password explicitly, compares bcrypt hash and returns a JWT. Wrong password receives 401. Registration always creates a customer; clients cannot choose admin.

### UC2: Booking tickets

Browse movies from GET /api/movies. MovieDetails requests a movie and upcoming screenings. Filter by cinema, date and city; compare prices. BookSeats requests GET /api/showtimes/:id and renders the seat array.

When the user confirms, send showtimeId and seat numbers (not price or user ID). The server uses req.user from the token. It reads the showtime, checks that it is upcoming and all selected seats are available, calculates price from the database, and saves the seats and Booking in a MongoDB transaction. If two people request the same seat, concurrent changes conflict and the later request is rejected/retried safely.

### UC3: Manage/cancel bookings

MyBookings calls GET /api/bookings/my. The controller filters by req.user._id and populates movie and cinema references. PATCH /api/bookings/:id/cancel finds the booking by both ID and owner. Cancellation is only allowed before the screening begins. In a transaction, it marks the Booking cancelled and releases its seats. A second cancellation is rejected; historical bookings are kept.

### UC4: Admin CRUD

AdminRoute checks login AND role. The admin chooses a movie, cinema or showtime tab, supplies fields, and calls POST to create, GET to read, PUT to update or DELETE to remove. The backend validates relationships and generates seat rows. For this course version, screenings with any booking history cannot be edited or deleted; records with dependent showtimes or reviews cannot be deleted. This avoids orphaned historical data. No payment or external cinema integration is implemented.

### UC5: Your feature (Mostafa) — Movie Ratings and Reviews

Start with models/Review.js:
- require("mongoose") imports the ODM.
- new mongoose.Schema defines the fields and checks.
- user: ObjectId ref User identifies the review author.
- movie: ObjectId ref Movie identifies the reviewed movie.
- rating: Number, required, min 1, max 5, plus Number.isInteger. The extra check blocks decimal ratings.
- comment: String, required, trim, maxlength 1000.
- timestamps adds createdAt and updatedAt.
- index on movie and createdAt helps find and sort reviews. It is not unique, because several reviews per user/movie are allowed.
- mongoose.model creates the Review model used to talk to MongoDB.
- module.exports lets the controller import it.

routes/reviewRoutes.js:
- Router makes a group of related URLs.
- GET /movie/:movieId is public.
- POST /, PUT /:id and DELETE /:id call requireAuth before the controller.
- app.js mounts this router under /api/reviews.

controllers/reviewController.js:
- validateReview checks star rating and comment before any write.
- createReview checks that movieId exists, uses req.user._id as the author and creates a Review. It never trusts a user ID supplied by the frontend.
- getMovieReviews uses Review.find to retrieve reviews for one movie; populate("user", "name") reads only review author's public name (and ID). sort orders newest first. reduce sums ratings then divides by the number of reviews. Empty list returns average:null, count:0.
- updateReview filters by BOTH review ID and user ID; new:true returns the changed record, runValidators:true activates schema validation.
- deleteReview also filters by both IDs; users cannot edit/delete other people's content.

frontend/src/components/Reviews.jsx:
- useState remembers reviews, rating, comment, editing ID, and UI status.
- useEffect loads reviews when movieId changes.
- load calls GET /reviews/movie/:movieId and updates React state.
- star inputs set rating (1–5); textarea updates comment on every keystroke.
- submit prevents page refresh, calls POST for a new review or PUT when editing, clears inputs and reloads the review list.
- remove asks for confirmation, calls DELETE and reloads.
- ownership check displays Edit/Delete only for the current review author. Backend checks independently for actual security.
- MovieDetails.jsx renders Reviews with the actual movie ID.

What happens in a live example? Choose five stars, type a review, click Publish. The POST request contains movieId, rating and comment. Middleware verifies JWT. The controller saves the Review document. HTTP 201 confirms success. React reloads the list and recalculates the display from the average returned by the API.

## Step 8 — Test, learn and commit

Run backend npm test. Follow DEMO-CHECKLIST.md for manual testing. In frontend run npm run build. Each member should test their route with valid, invalid and unauthorized input.

Use Git branches to avoid overwriting teammates. For example, for reviews:

```powershell
git switch -c feature/reviews
git status
```

Make and understand your own changes. Stage the specific files you actually changed, review `git diff --staged`, commit with a clear message, and push the branch to GitHub. Open a pull request, review and merge into main as a team. Check each contributor actually has their own commits on main per course guidelines. Never commit .env or node_modules.

## Step 9 — Practice the presentation

For your own use case, trace one successful action and one rejected action from the React event to the route, middleware, controller, model, MongoDB and response. Open the database collection to identify exactly what changed. Explain every imported library and every line of your assigned code. Take screenshots or a short recording of the demo as backup.

The PDF contains conflicting deadline dates between its cover and detailed sections; verify dates and submission status with your TA/CMS.
