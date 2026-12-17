# Cinematko

### Every Cinema. Every Movie. One Platform.


## 1. Team

| Name             | Student ID | GitHub Username |

| Eyad Wael        | 22002466 | EyadWael-H        |
| Belal El Dafrawy | 22002557 | belaleldafrawy    |
| Mohamed Mahmoud  | 22002510 | Mohamed-Mansour1 |
| Abdelhamid Rami  | 22002448 | abdelhamid-abbas  |
| Mostafa Elsamra  | 22002514 | mostafaelsamra  |

## 2. The idea

Cinematko is a centralized cinema discovery and ticket booking platform designed for moviegoers in Egypt. Currently, customers have to visit different cinema websites individually to check available movies, showtimes, ticket prices and seat availability. Cinematko aims to simplify this experience by bringing cinema information from different cinema providers into one platform. Users can search for movies, compare cinemas and screening times, select available seats and book their tickets through one website. The platform will also provide cinema administrators with tools to manage movies, cinemas and showtimes. For the course project, the application will demonstrate these functionalities using its own database and sample cinema information, with the possibility of integrating external cinema booking systems in the future.

## 3.1 The full product

Cinematko aims to become a centralized cinema discovery and ticket booking platform covering cinemas across Egypt.

The complete product will offer the following features:

**1. Movie Discovery and Search**
- Browse movies currently showing in Egyptian cinemas.
- Search for movies by title.
- View movie details, including descriptions, genres, duration, language and age ratings.
- Discover upcoming movie releases.

**2. Cinema Directory**
- Browse participating cinemas across Egypt.
- View cinema names, branches, locations and available facilities.
- Find cinemas showing a particular movie.

**3. Showtime and Price Comparison**
- Compare showtimes for the same movie across different cinemas.
- View screening dates and times.
- Compare ticket prices between participating cinemas.
- Filter results by location, date and cinema.

**4. Seat Selection and Ticket Booking**
- View the seating layout for a selected screening.
- Check seat availability.
- Select preferred seats.
- Confirm a reservation.
- Receive a booking confirmation with booking details.

**5. User Accounts and Booking Management**
- Register and log in.
- Manage personal account information.
- View previous and upcoming bookings.
- Cancel eligible reservations.
- View booking statuses.

**6. Cinema Administration**
- Provide authorized administrators with a management dashboard.
- Add, edit and delete movie information.
- Manage cinema information.
- Create, update and remove showtimes.
- Manage seating information and availability.

**7. Future Integrations**
- Integrate with external cinema booking systems where APIs or official integration agreements are available.
- Synchronize movie schedules and seat availability.
- Support online payment processing through suitable payment providers.
- Expand coverage to additional cinemas throughout Egypt.

The complete product represents the long-term vision. The university project will focus on demonstrating the main customer booking journey and cinema administration functionality using sample data stored in MongoDB rather than claiming live integration with external cinema systems.

## 3.2 Use cases

### Use case 1: User Registration and Login

**Actor:** Customer

**Description:**

A new user can create an account by entering their name, email and password. Existing users can log in using their registered email and password.

**User interaction:**
1. The user opens the registration or login page.
2. The user enters the required information.
3. The React application sends the information to the authentication API.
4. The backend validates the information.
5. The password is hashed using bcrypt before being stored.
6. When login is successful, the backend generates a JWT.
7. The website displays the authentication result and allows the user to access protected features.

**Database changes:**
- Create a new User document during registration.
- Store the user's name, email, hashed password and role.
- Retrieve the user information during login.

**API routes:**
- POST /api/auth/register
- POST /api/auth/login

**MongoDB model:** User

---

### Use case 2: Movie Ticket Booking and Seat Selection

**Actor:** Registered Customer

**Description:**

A registered customer can select a movie, choose a cinema and showtime, select available seats and create a booking.

**User interaction:**
1. The user browses or searches for a movie.
2. The user selects a cinema and screening time.
3. The website displays the available seating layout.
4. The user selects one or more available seats.
5. The user confirms the reservation.
6. The backend checks that the selected seats are still available.
7. The system creates a booking and updates the seat availability.
8. The website displays the booking confirmation and booking details.

**Database changes:**
- Create a new Booking document containing the user, showtime, selected seats, total price and booking status.
- Update the selected seats in the Showtime document to mark them as reserved.

**API routes:**
- GET /api/movies
- GET /api/cinemas
- GET /api/showtimes/:id
- POST /api/bookings

**MongoDB models:** Movie, Cinema, Showtime, Booking and User.

---

### Use case 3: Manage and Cancel Bookings

**Actor:** Registered Customer

**Description:**

A registered customer can view their existing bookings and cancel eligible reservations.

**User interaction:**
1. The user logs into their account.
2. The user opens the My Bookings page.
3. The website displays their bookings and their current statuses.
4. The user selects a booking eligible for cancellation.
5. The user confirms the cancellation.
6. The backend verifies that the booking belongs to the logged-in user and is eligible for cancellation.
7. The booking status changes to cancelled.
8. The reserved seats become available again.
9. The website displays the updated booking status.

**Database changes:**
- Retrieve bookings belonging to the authenticated user.
- Update the selected Booking document by changing its status to cancelled.
- Update the related Showtime document to release the cancelled seats.

**API routes:**
- GET /api/bookings/my
- PATCH /api/bookings/:id/cancel

**MongoDB models:** Booking and Showtime.

---

### Use case 4: Cinema Administration and Showtime Management

**Actor:** Authorized Administrator

**Description:**

An authorized administrator can manage movie information and cinema screening schedules through an administration dashboard.

**User interaction:**
1. The administrator logs into an authorized account.
2. The administrator opens the management dashboard.
3. The administrator can add new movies and update existing movie information.
4. The administrator can delete movies when they are no longer required and have no associated active screenings.
5. The administrator can create new showtimes for specific movies and cinemas.
6. The administrator can update or remove existing showtimes when appropriate.
7. The website displays the updated movie and screening information.

**Database changes:**
- Create, read, update and delete Movie documents.
- Create, read, update and delete Showtime documents.
- Store relationships between movies, cinemas and showtimes.

**API routes:**
- GET /api/admin/movies
- POST /api/admin/movies
- PUT /api/admin/movies/:id
- DELETE /api/admin/movies/:id
- GET /api/admin/showtimes
- POST /api/admin/showtimes
- PUT /api/admin/showtimes/:id
- DELETE /api/admin/showtimes/:id

All administration routes require authentication and administrator authorization.

**MongoDB models:** Movie, Showtime and Cinema.

### Use case 5: Movie Ratings and Reviews
Actor: Registered Customer

Description:

Users can rate movies and write reviews based on their cinema experience.

User interaction:
1. The user logs into their account.
2. The user opens a movie's details page.
3. The user submits a rating from 1 to 5 stars.
4. The user writes a review.
5. The website displays the submitted review.
6. The user can edit or delete their own review.
Database changes:
- Create a Review document containing the user, movie, rating and review text.
- Update the Review document when the user edits their review.
- Delete the Review document when the user removes their review.
API routes:
POST   /api/reviews
GET    /api/reviews/movie/:movieId
PUT    /api/reviews/:id
DELETE /api/reviews/:id


MongoDB models: User, Movie and Review.

## 4. Who owns what

| Team Member | Student ID | Assigned Use Case |

| Eyad Wael        | 22002466 | User Registration and Login |
|Belal ElDafrawy|22002557|Movie Ticket Booking and Seat Selection |
| Mohamed Mahmoud | 22002510 | Manage and Cancel Bookings |
| Abdelhamid Rami | 22002448 | Cinema Administration and Showtime Management |
|Mostafa Elsamra | 22002514 | Movie Ratings and Reviews |

## 5. Data model

The application will use MongoDB with Mongoose to manage five main models: User, Cinema, Movie, Showtime and Booking.

The models will be connected through references to maintain relationships between users, cinemas, movies, screenings and reservations.

### 5.1 User Model

The User model stores customer and administrator account information.

```javascript
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["customer", "admin"],
    default: "customer"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("User", userSchema);
```

### 5.2 Cinema Model

The Cinema model stores information about participating cinema branches.

```javascript
const mongoose = require("mongoose");

const cinemaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  facilities: [{
    type: String
  }],
  imageUrl: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Cinema", cinemaSchema);
```

### 5.3 Movie Model

The Movie model stores movie information displayed on the platform.

```javascript
const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  genre: [{
    type: String
  }],
  duration: {
    type: Number,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  ageRating: {
    type: String
  },
  releaseDate: {
    type: Date
  },
  posterUrl: {
    type: String
  },
  cast: [{
    type: String
  }],
  trailerUrl: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Movie", movieSchema);
```

### 5.4 Showtime Model

The Showtime model connects movies with cinema branches and stores screening schedules, ticket prices and seat availability.

```javascript
const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  seatNumber: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["available", "reserved"],
    default: "available"
  }
}, {
  _id: false
});

const showtimeSchema = new mongoose.Schema({
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Movie",
    required: true
  },
  cinema: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cinema",
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  ticketPrice: {
    type: Number,
    required: true,
    min: 0
  },
  seats: [seatSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model("Showtime", showtimeSchema);
```

### 5.5 Booking Model

The Booking model stores customer reservations and their selected seats.

```javascript
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  showtime: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Showtime",
    required: true
  },
  seats: [{
    type: String,
    required: true
  }],
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["confirmed", "cancelled"],
    default: "confirmed"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Booking", bookingSchema);
```
### 5.6 Review Model

```javascript
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Movie",
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  }
}, {
  timestamps: true
});

reviewSchema.index({ movie: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
```
### Data relationships and CRUD operations

- A User can have multiple Bookings.
- A Cinema can have multiple Showtimes.
- A Movie can appear in multiple Showtimes.
- A Showtime belongs to one Cinema and one Movie.
- A Booking belongs to one User and one Showtime.
- A Booking can contain multiple selected seats.

The application will support Create, Read, Update and Delete operations on the Movie and Showtime models through the administration functionality.

The User, Cinema and Booking models will also support the database operations required by their respective use cases.

Seat availability will be updated when bookings are created or cancelled. The backend will verify seat availability before confirming a booking to prevent reserving seats that are already occupied.
## 6. Run it locally

### Prerequisites

- Node.js 22 LTS (22.12 or newer) and npm.
- MongoDB Atlas cluster, a database user with read/write permissions and an allowed IP address.
- Git / VS Code.

### Back end

In a terminal opened at the repository root:

```powershell
cd backend
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Open backend/.env in VS Code. Fill both variables with your own private values:

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | Atlas connection string, including the database name cinematko (do not expose credentials) |
| JWT_SECRET | A long random secret used to sign login tokens |

Generate a random secret using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
On macOS/Linux use `cp .env.example .env` instead of Copy-Item.

```powershell
npm start
```

The API runs on http://localhost:3000. Visit http://localhost:3000/api/health; the exact response is `{"status":"ok"}`.

### Front end

Open a second terminal at the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open the Local URL printed by Vite (normally http://localhost:5173).
The frontend proxies API requests to port 3000 automatically.

### Add demonstration data (optional)

In another terminal inside backend/, run:

```powershell
npm run seed
```

This inserts eight fictional movies, two illustrative demo cinemas and future screenings for the next seven calendar days in MongoDB. Rerun the command if old screenings have expired. Existing bookings, reviews, users, ticket prices and seat reservations are not reset. The app fetches the catalog from the API; local artwork and animated poster teasers are presentation assets only. The API also works with a completely empty database.

### Create an administrator

Register an account from the website first. In a backend/ terminal, run:

```powershell
npm run admin -- your-email@example.com
```

Replace the example email with the registered account. Log out and back in. The Admin page will appear. Use a separate customer account for the ordinary booking/review demo.

### Test

```powershell
cd backend
npm test
```

To run the optional database integration test, set TEST_MONGODB_URI to a separate MongoDB replica-set or Atlas cluster connection string. The test creates and removes only its uniquely named temporary database.

```powershell
$env:TEST_MONGODB_URI="your-test-connection-string"
npm run test:integration
```

In frontend/, run `npm run build` to validate the production build.

See docs/STEP-BY-STEP.md for the learning guide and docs/DEMO-CHECKLIST.md for each use case.

## 7. Cinema experience improvements

- Responsive poster catalog, movie search, genre and audience-rating sorting.
- Movie details include optional cast, trailer URL, actual review averages and date-filtered showtimes.
- Cinema cards have optional image URLs and links to the venue’s upcoming screenings.
- Seat map displays the actual database layout and price, with selected/reserved seats and an aisle.
- Ratings and reviews show the score distribution, review sorting and owner-only edit/delete controls. Multiple reviews per user/movie remain allowed.
- Admins can add optional movie cast/trailer and cinema image URLs through the existing admin forms.

All seed films, cast credits, photographs and animated poster previews are fictional/illustrative project assets; real trailers can be linked by an administrator. No real cinema integration or payment processing is claimed. See [docs/CINEMATKO-UPGRADE.md](docs/CINEMATKO-UPGRADE.md).
## Live Website

- Frontend: https://cinematko-frontend.vercel.app
- Backend: https://cinematko-backend.vercel.app

Both services are deployed on Vercel, with MongoDB Atlas as the database.