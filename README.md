# EventLy — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Node.js, Express, MongoDB (Mongoose), JWT Authentication, React, Vite, React Router, and Tailwind CSS**, following **Test-Driven Development (TDD)** and **MVC architecture**.

---

## Project Overview

EventLy allows users to discover upcoming live events (concerts, conferences, sports, theatre, festivals), search and filter by multiple criteria, book tickets with real-time seat availability, and manage or cancel bookings before an event starts. Administrators have a dedicated workspace to create, update, and delete events, add seats, and inspect per-event booking records.

### Key Features & Business Rules
- **Authentication & Role-Based Access (`User` vs `Admin`):**
  - JWT Bearer token authentication with `bcryptjs` password hashing.
  - Public registration always creates standard `user` accounts; admin accounts are created manually via changing role MongoDB database.
  - Admin accounts are restricted from booking tickets (`403 Forbidden` on API and disabled in UI).
- **Events Management & Search:**
  - Unique uppercase `eventCode` enforcement (duplicate codes rejected with `409 Conflict`).
  - Public browsing and multi-criteria search (`name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`) for upcoming events.
  - Admin-only event creation, editing, deletion, and seat top-up (`POST /api/events/:id/add-seats`).
- **Atomic Ticket Booking & Cancellation:**
  - Ticket counts must be whole numbers `>= 1` and `<= seatsAvailable`.
  - Past or already-started events cannot be booked.
  - Seat counts are decremented atomically in MongoDB (`findOneAndUpdate`) to prevent overselling.
  - Every booking records `user`, `event`, `tickets`, `totalPrice` (snapshot at booking time), `bookedAt`, and `status` (`confirmed` | `cancelled`).
  - Only the booking owner can cancel a booking, and only before the event starts; cancellation restores seats atomically and cannot be performed twice.
- **Responsive UI & Localization:**
  - Deep cosmic-purple & magenta theme with 3D coverflow hero carousel, 3D animated blobs, frosted glass login/signup, `react-toastify` notifications, and explicit CSS `@media` queries for mobile, tablet, and laptop/desktop.
  - Prices formatted in **Indian Rupees (INR)** and timestamps in **IST (`Asia/Kolkata`)**.

---

## Tech Stack

- **Backend:** Node.js, Express.js, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Testing:** Vitest, Supertest
- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS v4, Lucide React, React Toastify

---

## Architecture

The application follows a decoupled **Client–Server** design with a **Backend MVC** REST API and a **Frontend SPA** organized around React Router guards and a reusable `DashboardShell`.

```mermaid
flowchart LR
  User["User / Admin Browser"] --> Router["React Router (App.jsx)"]
  Router --> Public["Public Pages: LandingPage, EventsPage, AuthPage"]
  Router --> Protected["Protected Dashboards: UserDashboard, AdminDashboard, AdminEventBookingsPage"]
  Public --> API["Fetch Client (client.js + JWT)"]
  Protected --> API
  API --> Express["Express App (app.js)"]
  Express --> MW["Middleware: protect, adminOnly, errorHandler"]
  MW --> Controllers["MVC Controllers: auth, event, booking"]
  Controllers --> Models["Mongoose Models: User, Event, Booking"]
  Models --> MongoDB[("MongoDB")]
```

### Directory Structure

```text
ticket/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection (db.js)
│   │   ├── controllers/     # MVC controllers (authController, eventController, bookingController)
│   │   ├── middleware/      # JWT auth, role checks, centralized error handler
│   │   ├── models/          # Mongoose schemas (User, Event, Booking)
│   │   ├── routes/          # Express route definitions
│   │   ├── scripts/         # Manual admin seed script (seedAdmin.js)
│   │   ├── utils/           # Operational error class (AppError.js)
│   │   ├── app.js           # Express app & CORS configuration
│   │   └── server.js        # HTTP server entry point
│   └── tests/               # Vitest + Supertest integration test suites
├── frontend/
│   ├── assets/              # Brand logo, 3D blobs, illustrations, and dashboard PNG icons
│   └── src/
│       ├── api/             # REST fetch client (client.js)
│       ├── components/      # Navbar, HeroSection, AboutSection, FooterSection, DashboardShell, Modals
│       ├── pages/           # LandingPage, AuthPage, EventsPage, UserDashboard, AdminDashboard, AdminEventBookingsPage
│       └── utils/           # Auth session helpers (auth.js) & INR/IST formatters (eventMedia.js)
└── prompts/                 # Raw unedited AI session transcript
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Backend Setup

```powershell
cd backend
npm install
```

Create `backend/.env` (or copy from `backend/.env.example`):

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/event_ticket_booking
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/event_ticket_booking_test
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
```


The backend API runs at `http://localhost:5000`.

### 2. Frontend Setup

```powershell
cd frontend
npm install
```

Optionally create `frontend/.env` (from `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:

```powershell
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new standard user |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `GET` | `/api/events` | Public | List all upcoming events |
| `GET` | `/api/events/search` | Public | Search events (`name`, `venue`, `category`, date/price range) |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| `GET` | `/api/events/:id/bookings` | Admin | View all booking records for an event |
| `POST` | `/api/events/:id/book` | User | Book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | View logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed upcoming booking |

---

## Screenshots

> Add your captured screenshots to `screenshots/` and verify the filenames below:

- **Landing Page (Hero 3D Carousel & About Section):** `![Landing Page](./screenshots/landing-page.png)`
- **Login Page (Frosted Glass Card & Demo Buttons):** `![Login Page](./screenshots/login-page.png)`
- **Events Page (Search & Filters):** `![Events Page](./screenshots/events-page.png)`
- **User Dashboard & Inline My Bookings:** `![User Dashboard](./screenshots/user-dashboard.png)`
- **Admin Dashboard & Event Booking Records:** `![Admin Dashboard](./screenshots/admin-dashboard.png)`

---

## Test Report

Run the backend test suite (requires MongoDB running locally):

```powershell
cd backend
npm test
```

### Latest Test Run & Coverage Results (`npm run test:coverage`)

```text
 ✓ tests/auth.test.js (10) 1091ms
 ✓ tests/bookings.test.js (10) 5358ms
 ✓ tests/events.test.js (8) 4422ms

 Test Files  3 passed (3)
      Tests  28 passed (25)
   Duration  20.29s

 % Coverage report from v8
------------------|---------|----------|---------|---------|-------------------
File              | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------|---------|----------|---------|---------|-------------------
All files         |   84.21 |     66.11 |   84.61 |   
84.21 |                   
 src/app.js       |   95.65 |       40 |     100 |   
 95.65 | 25,36             
 src/controllers  |   85.79 |    69.41 |   93.75 |   
 85.79 |                   
 src/middleware   |   60.81 |       55 |      75 |   
 64.86 |                   
 src/models       |     100 |    66.66 |     100 |     100 |                   
 src/routes       |     100 |      100 |     100 |     100 |                   
 src/utils        |     100 |      100 |     100 |     100 | 
 
     


```

To generate a code coverage report:

```powershell
cd backend
npm run test:coverage
```

---

## My AI Usage

### AI Tools Used
- **Gemini (Antigravity AI Assistant)**

### How I Used AI
- **Generating Boilerplate:** Used Gemini to scaffold the backend MVC folder structure (`models/`, `controllers/`, `routes/`, `middleware/`, `scripts/`), Express + Mongoose setup, Vitest + Supertest test files, and React + Vite + Tailwind component boilerplate.
- **Styling & Responsive Design:** Used Gemini to style the cosmic dark-purple and magenta theme, CSS keyframe animations (3D coverflow carousel, 3D floating blobs, modal pop-in), and explicit `@media` queries for mobile phones, tablets, and laptops.
- **Asking How to Do It Better:** Asked Gemini for architectural and best-practice improvements throughout development—such as replacing `AuthContext` with clean React Router route guards and `Outlet` context, building a reusable `DashboardShell` shared between `UserDashboard` and `AdminDashboard`, enforcing atomic seat updates in MongoDB, and debugging the Mongoose `async` `pre('save')` hook (`next is not a function`).

### Reflection on AI Impact
Using AI significantly accelerated boilerplate creation, CSS/Tailwind styling, and test scaffolding, allowing me to focus more on business rules, edge cases (past-event booking, atomic seat decrement, role-based access, cancellation integrity), and user experience. Reviewing every generated file and running the automated test suite ensured the final implementation stayed clean, accurate, and aligned with the assessment requirements.

---

## AI Chat History

Raw, unedited AI session transcripts are stored in the [`prompts/`](./prompts/) directory at the root of the repository.
