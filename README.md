# iMovies Cinema

A full-stack MERN cinema ticket-booking application created by me ,**Sambhav Shahi**, as a college project. Customers can discover movies, choose showtimes, select seats and manage bookings. Administrators can manage the movie catalogue and schedule shows.

## Live demo

**Try iMovies Cinema:** [https://imoviescinema.onrender.com/](https://imoviescinema.onrender.com/)

> The demo is hosted on Render. The first request may take a little longer if the service has been idle.

> **Project status:** This is a learning/demo project. It includes simulated payments and a basic seat-hold workflow; it is not ready to process real payments or operate a production cinema without further security and concurrency work.

## Features

### Customer experience
- Browse, search and filter movies.
- View movie information and upcoming showtimes.
- Select up to 10 seats and place a temporary five-minute hold.
- Create bookings and view booking history.
- Cancel eligible bookings (at least two hours before the show).

### Administration
- Admin-only dashboard with basic statistics.
- Add and edit movies, archive movies, create theatres and schedule shows.
- Automatically create seats when a show is created.

### Technical features
- React 18 and Vite single-page application.
- Express REST API backed by MongoDB and Mongoose.
- JWT authentication, password hashing with bcrypt, and role-based admin routes.
- Socket.IO events to refresh seat availability for connected clients.
- Request validation on authentication endpoints, basic API rate limiting, Helmet security headers and centralized error handling.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios, Lucide React |
| Backend | Node.js 20+, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Live updates | Socket.IO |
| Validation | Zod |

## Requirements

- Node.js 20 or later
- npm (included with Node.js)
- A running MongoDB instance or MongoDB Atlas database

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/Sambhav782/imoviesCinema.git
cd imoviesCinema
```

### 2. Install dependencies

Run this once from the repository root:

```bash
npm install
```

The root package uses npm workspaces to install the client and server dependencies.

### 3. Configure the server

Copy the example environment file:

**Windows Command Prompt**
```cmd
copy server\.env.example server\.env
```

**PowerShell / macOS / Linux**
```bash
cp server/.env.example server/.env
```

Edit `server/.env` and set at least:

- `MONGODB_URI`: your MongoDB connection string.
- `JWT_SECRET`: a long, random secret (at least 32 characters).
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: credentials for the seeded admin account.

Keep the real `server/.env` file private. It is ignored by Git. Never commit database credentials, JWT secrets or real passwords.

### 4. Seed demo data

```bash
npm run seed
```

This creates demo movies, a theatre, upcoming shows, seats and an admin account using the configured environment values.

**Important:** The current seed script clears the existing Movie, Theatre, Show and Seat collections before inserting demo data. Do not run it against a database containing data you want to keep. It also updates the configured admin account's password.

### 5. Start the application

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

The frontend expects the API at `http://localhost:5000/api` by default. You can override it with `VITE_API_URL`. The Socket.IO client defaults to `http://localhost:5000` and can be overridden with `VITE_SOCKET_URL`.

## Available scripts

Run these from the repository root:

| Command | Description |
|---|---|
| `npm run dev` | Start the Express API and Vite development server together |
| `npm run build` | Build the React frontend |
| `npm start` | Start the Express server |
| `npm run seed` | Reset and populate the demo cinema data |
| `npm test` | Run the server's Node.js test runner |

The test script uses Node's built-in test runner. Tests should be added as the application is developed; a successful command with no test files is not proof that the application has been fully tested.

## Demo login

The seed script creates an administrator using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`. Customers can register through the application.

Do not use the example credentials in a public deployment. Change the demo password before sharing the application.

## Project layout

```text
imoviesCinema/
├── client/
│   └── src/
│       ├── components/   # Shared interface components
│       ├── context/      # Authentication state
│       └── pages/        # Home, movie, booking and admin screens
├── server/
│   └── src/
│       ├── config/       # Database connection
│       ├── middleware/   # Authentication and error handling
│       ├── models/       # Mongoose schemas and models
│       ├── routes/       # REST API endpoints
│       └── utils/        # Shared server utilities
├── package.json          # npm workspaces and root scripts
└── README.md
```

## Important limitations and production checklist

- **Payments are mocked.** The current flow records a successful mock payment; it does not charge a card or connect to a payment provider. Integrate a legitimate payment gateway and verify payment callbacks on the server before accepting real payments.
- **Booking concurrency needs hardening.** Seat holds and booking confirmation are implemented with separate database operations, not one transaction. Add transaction-based booking finalization, atomic seat-state transitions and robust hold-expiry handling before handling concurrent real customers.
- **Seed data is destructive.** The seed script clears the Movie, Theatre, Show and Seat collections. Use a separate disposable development database for seeding.
- **Production configuration is incomplete.** Use HTTPS, a strong secret manager, a MongoDB replica set, appropriate CORS origins, monitoring and backups. If the API is scaled to multiple instances, configure a shared Socket.IO adapter such as Redis.
- **Operational features are demo-level.** Add automated tests for authentication, authorization, seat conflicts, booking cancellation and admin operations before deployment.

## Author

**Sambhav Shahi**  
GitHub: [@Sambhav782](https://github.com/Sambhav782)

## Contributing

Keep changes focused, use clear names and formatting, and add tests for new behaviour. Never commit local environment files, credentials, build output or dependencies.
