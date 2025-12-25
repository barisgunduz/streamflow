# StreamFlow Demo (Frontend MVP)

A backend-ready frontend MVP for a streamer scheduling, live tracking, and discovery platform.

This project centralizes:
- stream schedules
- live indicators
- creator profiles
- discovery & featured logic
- admin moderation tools

into a single responsive web application.

---

## 🚀 Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (default: http://localhost:5173).

---

## 🔐 Demo Accounts

### Normal User
Email: `demo@user.com`  
Password: `demo123`

### Admin User
Email: `admin@streamflow.dev`  
Password: `admin123`

> Admin accounts unlock the Admin Panel at `/admin`.

---

## 🧠 Project Architecture

All UI → API communication goes through:

```
src/api/client.js
```

### API Modes

| Mode | Description |
|------|-----------|
Mock | Uses `src/mock/*` (default) |
Real | Calls your backend API |

To switch to real backend, create `.env.local`:

```bash
VITE_API_MODE=real
VITE_API_BASE_URL=http://localhost:4000/api
```

---

## 🔌 Expected Backend Endpoints

```http
POST   /auth/login
POST   /auth/register
GET    /me
GET    /home
GET    /calendar
GET    /following
GET    /users?query=
POST   /follow/:userId
DELETE /follow/:userId
POST   /live
```

### Live Endpoint Body

```json
{ "isLive": true }
```

---

## 🧪 Dummy Data Location

| Path | Purpose |
|-----|------|
`src/mock/db.js` | Users, schedules, follows, featured rules |
`src/mock/mockApi.js` | Async mock backend |

You can keep the UI untouched when adding a backend.  
Just switch API mode from `mock` to `real`.

---

## 🧩 Core Features

- Unified monthly calendar (FullCalendar)
- Live start/stop system with timer
- Public creator profiles
- Visual widget system (image + link)
- Featured discovery algorithm
- Follow & search system
- Admin panel: verification, bans, metrics
- Light / Dark mode
- Mobile responsive layout

---

## 🛠 Tech Stack

- React
- Vite
- React Router
- FullCalendar
- Context API
- Mock backend architecture

---

## 🏁 Status

This repository represents a production-ready frontend MVP, designed to connect directly to a real backend with minimal UI changes.
