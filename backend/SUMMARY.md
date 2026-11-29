# URL Shortener - Project Summary

## Built By
aldzikra - November 2026

## Architecture
Full-stack URL shortener with Go backend and Next.js frontend template.

## Backend (Go + Gin + PostgreSQL)

### Authentication Module (`internal/auth/`)
- `User` model: id, username, email, bcrypt-hashed password, timestamps
- `RegisterRequest` DTO: username (3-30), email, password (min 8 chars)
- `LoginRequest` DTO: email, password
- Repository: `GetUserByEmail`, `CreateUser`
- Service: `Register` (bcrypt hash), `Login` (verify + JWT)
- Routes: `POST /api/auth/register`, `POST /api/auth/login`
- Handler: Proper HTTP status codes (201, 400, 401, 409, 500)

### URL Module (`internal/url/`)
- `Url` model: id (uuid), user_id (int FK), original_url, short_code (varchar 10), clicks, expired_at, created_at, updated_at
- `CreateUrlRequest` DTO: original_url (required, url format), expires_at (optional)
- `UpdateUrlRequest` DTO: original_url, expires_at, is_active (all optional)
- `UrlResponse` DTO: id, original_url, short_code, short_url, clicks, is_active, expires_at, created_at, updated_at
- Repository: Create, FindById, FindByShortCode, FindAllByUserId, Update, Delete, IncrementClicks
- Service: GenerateShortCode, Create, GetById, GetAll, Update, Delete, Redirect (with expiration check)
- Routes: `POST /api/urls/`, `GET /api/urls/`, `GET /api/urls/:id`, `PUT /api/urls/:id`, `DELETE /api/urls/:id`
- Public: `GET /:short_code` redirect

### Configuration
- `.env`: PORT, DATABASE_URL, JWT_SECRET
- JWT Secret from env, 24-hour token expiry

### Health Check
- `GET /api/health` → `{"message":"API is running","status":"ok"}`

## Database Schema
- `users` table: id (integer PK), username (varchar 30, UNIQUE, check >=3), email (varchar 100, UNIQUE), password (text), created_at, updated_at
- `urls` table: id (uuid PK, gen_random_uuid), user_id (integer FK→users), original_url (text), short_code (varchar 10, UNIQUE), clicks (integer, default 0), expired_at (timestamptz, nullable), created_at, updated_at

## API Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, get JWT token |
| GET | `/api/health` | No | Health check |
| POST | `/api/urls/` | Yes | Create short URL |
| GET | `/api/urls/` | Yes | Get user's URLs |
| GET | `/api/urls/:id` | Yes | Get URL by ID |
| PUT | `/api/urls/:id` | Yes | Update URL |
| DELETE | `/api/urls/:id` | Yes | Delete URL |
| GET | `/:code` | No | Public redirect |

## Test Results
```
✅ Register: {"id":"46","username":"finalclean2",...}
✅ Login: {"token":" eyJhbGci...","user":{...}}
✅ Create URL: {"id":"8c02d1f3-...","short_code":"AqV6M2","short_url":"http://localhost:5000/AqV6M2",...}
✅ Get All URLs: [{"id":"8c02d1f3-...","original_url":"https://github.com",...}]
✅ Public Redirect: HTTP 302 to original URL
✅ Clicks increment: 0 → 1 after redirect
✅ Error cases: 400, 401, 409, 404, 500 all handled correctly
```

## Documentation Files
1. `backend/API_DOCUMENTATION.md` - Full API reference
2. `backend/swagger.yaml` - OpenAPI 3.0 spec
3. `web/FRONTEND_DOCUMENTATION.md` - Frontend integration guide

## Frontend Status
Next.js 14 App Router template with basic setup. Authentication UI and URL management pages need to be implemented per the frontend documentation.

## Running
```bash
cd backend
go run cmd/api/main.go  # Server on :5000
```