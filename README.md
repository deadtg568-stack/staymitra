# Staymitra — Hotel Management System

A real two-tier Hotel PMS: a React frontend and an Express + SQLite
backend. Reservations, billing, housekeeping, restaurant POS,
surveillance (simulated), staff, guest relations, and an AI concierge —
all backed by an actual database and a JWT-secured API, not browser
localStorage.

```
staymitra/
├── src/                  # React frontend (Vite)
│   ├── App.jsx            # All UI modules
│   ├── api.js              # Backend API client
│   ├── main.jsx
│   └── index.css
├── server/                # Express + SQLite backend
│   ├── index.js            # Server entry point
│   ├── db/
│   │   ├── database.js      # Schema + connection
│   │   └── seed.js          # Demo data loader
│   ├── middleware/
│   │   └── auth.js           # JWT verification, role checks
│   └── routes/              # One file per module (auth, rooms, bookings, …)
├── package.json            # Frontend deps
├── server/package.json     # Backend deps (separate, on purpose)
└── vite.config.js
```

## Requirements

- Node.js 18 or later
- npm

## 1. Set up and run the backend

```bash
cd server
npm install
```

A `server/.env` file is already included with a real, randomly generated
`JWT_SECRET` — the server will run immediately. The only thing you may
want to add is `ANTHROPIC_API_KEY` (open `server/.env` and paste in a
key from https://console.anthropic.com/) if you want the **AI Concierge**
page to work. Every other module works with no key at all.

If `server/.env` is ever missing (e.g. you deleted it, or you're
setting this up somewhere fresh), the server will refuse to start and
print exact copy-paste instructions to fix it — it will not silently
run with insecure defaults.

Load the demo data and start the API:

```bash
npm run seed   # creates server/db/staymitra.sqlite with demo rooms, guests, bookings, users
npm run dev    # starts the API on http://localhost:4000
```

You should see:
```
Staymitra API running on http://localhost:4000
Allowed frontend origins: http://localhost:5173
```

## 2. Set up and run the frontend

In a **second terminal**, from the project root (not `server/`):

```bash
npm install
npm run dev
```

A `.env` is already included at the project root pointing at
`http://localhost:4000/api` — no setup needed unless your backend runs
somewhere else, in which case edit `VITE_API_URL` in `.env`.

Open the URL it prints — usually **http://localhost:5173**.

## Demo accounts

| Role          | Username      | Password   |
|---------------|---------------|------------|
| Super Admin   | `superadmin`  | `super123` |
| Admin         | `admin`       | `admin123` |
| Receptionist  | `reception`   | `recep123` |
| Housekeeping  | `housekeep`   | `house123` |

The login screen also lists these — click any one to autofill.

## How auth actually works now

- Login posts to `POST /api/auth/login`, which checks the password
  against a `bcrypt` hash stored in SQLite and returns a signed JWT.
- The frontend stores that token in `localStorage` (only the token —
  no user data, no passwords) and sends it as `Authorization: Bearer <token>`
  on every subsequent request.
- Every API route runs through `requireAuth` (verifies the token) and
  most also run through `requirePage("...")`, which checks the user's
  role against the same permission map the old frontend used to fake —
  except now it's enforced server-side and can't be bypassed by editing
  browser state.
- User management (`/api/admin/users`) additionally requires the
  `superadmin` role specifically, checked with `requireRole`.

## Data persistence

Everything lives in `server/db/staymitra.sqlite` — a real file-based
SQL database. Refreshing the browser, closing the tab, or restarting
the frontend changes nothing; only restarting the backend with
`npm run seed` again resets the data.

## AI Concierge

The Concierge page now calls **your own backend** at
`POST /api/ai/concierge`, never the Anthropic API directly. The backend
attaches `ANTHROPIC_API_KEY` from its own `.env` file server-side — the
browser never sees that key. If you haven't set a real key, the
Concierge page will show a clear "not configured" message instead of
silently failing.

## Building for production

Frontend:
```bash
npm run build      # outputs static files to dist/
```
Serve `dist/` with any static host. Set `VITE_API_URL` (in `.env`,
before building) to wherever you deploy the backend.

Backend:
```bash
cd server
npm start           # plain node, no --watch
```
Deploy this anywhere that runs Node (a VPS, Render, Railway, Fly.io,
etc.). Make sure `JWT_SECRET` and `ANTHROPIC_API_KEY` are set as real
environment variables there, not committed `.env` files, and update
`CORS_ORIGIN` to your real frontend domain.

## Extending it

Each route file in `server/routes/` is independent and follows the
same shape: an Express router, a `requireAuth` + `requirePage` guard,
and a handful of endpoints that read/write SQLite via `better-sqlite3`
(synchronous, no async/await needed for queries). Adding a new module
means: add a table to `db/database.js`, add a route file, register it
in `server/index.js`, add the page key to `ROLE_PAGES` in
`middleware/auth.js`, then add the matching calls to `src/api.js` and
a new component in `src/App.jsx`.
