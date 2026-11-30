<p align="center">
  <img src="docs/assets/logo/logo-full-dark.svg" alt="snip" height="40">
</p>

<p align="center">
  A full-stack URL shortener — turn long links into short ones, track clicks, and pause or expire them whenever you want.
</p>

<p align="center">
  <img alt="Go" src="https://img.shields.io/badge/Go-1.27-00ADD8?logo=go&logoColor=white">
  <img alt="Gin" src="https://img.shields.io/badge/Gin-1.12-008ECF">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white">
</p>

---

## Features

- **Accounts:** register and log in with email and password (passwords hashed with bcrypt, sessions use JWT tokens).
- **Short links:** a random 6-character code for every URL, e.g. `snip.id/pR7mZt`.
- **Click tracking:** each redirect increments the link's click count.
- **Expiry dates:** links can stop working automatically after a set date.
- **Pause / resume:** turn a link off without deleting it.
- **Private dashboard:** users can see, edit and delete only their own links.

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Go, [Gin](https://gin-gonic.com/), [pgx](https://github.com/jackc/pgx), [golang-jwt](https://github.com/golang-jwt/jwt), godotenv |
| Database | PostgreSQL (`pgcrypto` for UUIDs) |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion |
| Design | [Design canvas](https://claude.ai/artifact/74sgfnHs2gsPQT2EkFoMMf) — desktop & mobile screens |

## Project structure

```
url-shortener/
├── backend/                   # Go REST API
│   ├── cmd/api/main.go        # entry point, route wiring
│   ├── config/                # env config (PORT, DATABASE_URL, JWT_SECRET, BASE_URL)
│   ├── internal/
│   │   ├── auth/              # register / login (handler → service → repository)
│   │   └── url/               # short-link CRUD + redirect
│   ├── pkg/
│   │   ├── database/          # PostgreSQL connection pool
│   │   └── middleware/        # JWT auth middleware
│   ├── migrations/            # SQL migrations (up / down)
│   ├── API_DOCUMENTATION.md
│   └── swagger.yaml           # OpenAPI spec
├── web/                       # Next.js frontend
│   ├── app/
│   └── FRONTEND_DOCUMENTATION.md
└── docs/                      # design assets & tokens
    ├── README.md
    └── assets/                # logo, icons, favicon (SVG)
```

Each backend module follows the same layering: **handler** (HTTP) → **service** (business rules) → **repository** (SQL).

## Getting started

### Prerequisites

- Go 1.27+
- Node.js 20+ and npm
- PostgreSQL 14+

### 1. Database

```bash
createdb url-shortener
psql -d url-shortener -f backend/migrations/0001_init.up.sql
```

Or with [golang-migrate](https://github.com/golang-migrate/migrate):

```bash
migrate -path backend/migrations -database "$DATABASE_URL" up
```

### 2. Backend

Create `backend/.env`:

```env
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/url-shortener?sslmode=disable
JWT_SECRET=change_me_to_a_long_random_string
BASE_URL=http://localhost:5000
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `5000` | Port the API listens on |
| `DATABASE_URL` | yes | — | PostgreSQL connection string |
| `JWT_SECRET` | yes | — | Secret used to sign tokens; the server refuses to start without it |
| `BASE_URL` | no | `http://localhost:$PORT` | Prefix for generated short links; use `https://snip.id` in production |

Run it:

```bash
cd backend
go run cmd/api/main.go
# → Server running on port: 5000
curl http://localhost:5000/api/health
```

### 3. Frontend

```bash
cd web
npm install
npm run dev
# → http://localhost:3000
```

## API overview

Base URL: `http://localhost:5000`. Protected routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | Health check |
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Log in, returns `{ token, user }` |
| POST | `/api/urls/` | ✓ | Create a short link |
| GET | `/api/urls/` | ✓ | List your links |
| GET | `/api/urls/:id` | ✓ | Get one link |
| PUT | `/api/urls/:id` | ✓ | Update URL, expiry or active state |
| DELETE | `/api/urls/:id` | ✓ | Delete a link |
| GET | `/:code` | – | Redirect to the original URL (404 if missing, paused or expired) |

Example:

```bash
TOKEN=$(curl -s -X POST localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"secret123"}' | jq -r .token)

curl -X POST localhost:5000/api/urls/ \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"original_url":"https://github.com"}'
```

The full reference is in [`backend/API_DOCUMENTATION.md`](backend/API_DOCUMENTATION.md) and [`backend/swagger.yaml`](backend/swagger.yaml).

## Design

Screens are designed in the [design canvas](https://claude.ai/artifact/74sgfnHs2gsPQT2EkFoMMf): landing page, login, register, dashboard, edit link and 404, each with a desktop and a mobile layout.
The logo, icons and design tokens (colors, type, radius) are in [`docs/`](docs/README.md).

## Roadmap

- [x] Auth API (register, login, JWT)
- [x] Short-link CRUD, redirect, click counter, expiry
- [x] UI design (desktop & mobile)
- [ ] Frontend: landing page
- [ ] Frontend: login & register
- [ ] Frontend: dashboard (create, list, edit, delete)
- [ ] CORS config for the frontend origin
- [ ] Deploy (`snip.id`)

## License

MIT © 2026 aldzikra
