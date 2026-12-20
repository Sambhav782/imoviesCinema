# iMovies Cinema

A full-stack MERN cinema ticket booking platform with customer and admin workflows, JWT authentication, MongoDB persistence, and Socket.IO seat updates.

## Stack
- **Frontend:** React 18, Vite, React Router, Axios, Socket.IO Client
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT, bcrypt, Socket.IO
- **Security:** Helmet, rate limiting, validation, role-based authorization

## Features
- Browse, search, and filter movies; view details and showtimes
- Interactive seat selection with live availability and temporary seat holds
- Booking creation, payment simulation, booking history, cancellation
- Admin dashboard and CRUD for movies, theatres, screens, and shows
- Seed data for a quick local demo

## Quick start
1. Install Node.js 20+ and MongoDB.
2. Copy `server/.env.example` to `server/.env` and set values.
3. From the repository root run `npm install`.
4. Run `npm run seed` to add demo movies, theatres, screens, and shows.
5. Run `npm run dev` to start the API and Vite client.

Frontend: http://localhost:5173  
API: http://localhost:5000/api  
Health: http://localhost:5000/api/health

## Demo access
The seed script creates an admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the server environment. Customers can register through the website; the seed script does not create a customer account. Change all demo credentials before deploying.

## Environment
See `server/.env.example`. Never commit real secrets. Configure a strong JWT secret and a production MongoDB URI before deployment.

## Important implementation notes
- The payment provider is deliberately a **mock payment adapter**. It does not charge real cards. Replace it with a PCI-compliant provider integration before accepting payments.
- Seat holds are time-limited and stale holds are cleared when the seat map is refreshed. For production-grade concurrency, move hold/booking finalization into a MongoDB transaction and add a scheduled expiry worker.
- For production, use HTTPS, a managed MongoDB replica set, a shared Socket.IO adapter (such as Redis) across multiple API instances, and a real email/SMS provider.
