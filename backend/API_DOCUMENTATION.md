# URL Shortener API Documentation

## Base URL
`http://localhost:5000`

## Authentication

All URL endpoints require authentication via Bearer JWT token.

### Register
```http
POST /api/auth/register
```
**Request:**
```json
{
  "username": "string (3-30 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars)"
}
```

**Response:**
- `201 Created` - User registered successfully
- `400 Bad Request` - Validation error (password too short, etc.)
- `409 Conflict` - Username or email already taken

### Login
```http
POST /api/auth/login
```
**Request:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
- `200 OK` - `{"token": "jwt_token", "user": {user_object}}`
- `401 Unauthorized` - Invalid email or password

### Public Redirect (no auth required)
```http
GET /:short_code
```
Redirects to the original URL. Returns 404 if not found or expired.

---

## URL Management (Protected)

All URL endpoints require Bearer token in Authorization header.

### Create Short URL
```http
POST /api/urls/
```
**Headers:** `Authorization: Bearer <token>`
**Request:**
```json
{
  "original_url": "https://www.example.com"
}
```

**Response:**
- `201 Created` - `{"id": "uuid", "short_code": "abc123", "short_url": "http://localhost:5000/abc123", "clicks": 0, "is_active": false, "expires_at": null, "created_at": "..."}`
- `400 Bad Request` - Invalid URL format
- `409 Conflict` - URL already registered for this user

### Get All URLs (User's URLs)
```http
GET /api/urls/
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
- `200 OK` - Array of URL objects
- `401 Unauthorized` - Missing or invalid token

### Get URL by ID
```http
GET /api/urls/:id
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
- `200 OK` - Single URL object
- `404 Not Found` - URL not found or doesn't belong to user

### Update URL
```http
PUT /api/urls/:id
```
**Headers:** `Authorization: Bearer <token>`
**Request:**
```json
{
  "original_url": "https://new-example.com (optional)",
  "expires_at": "2024-12-31T23:59:59Z (optional)",
  "is_active": true (optional)
}
```

**Response:**
- `200 OK` - Updated URL object
- `400 Bad Request` - Invalid format
- `404 Not Found` - URL not found

### Delete URL
```http
DELETE /api/urls/:id
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
- `204 No Content` - URL deleted successfully
- `404 Not Found` - URL not found

---

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - Validation error or invalid format |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - (Not implemented, auth required for URL ops) |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Username/email already taken, URL already registered |
| 500 | Internal Server Error |

---

## Database Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | integer | Primary Key, Auto-increment |
| username | varchar(30) | Not Null, Unique, Check length >= 3 |
| email | varchar(100) | Not Null, Unique |
| password | text | Not Null |
| created_at | timestamptz | Not Null, Default now() |
| updated_at | timestamptz | Not Null, Default now() |

### URLs Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | Primary Key, Default gen_random_uuid() |
| user_id | integer | Not Null, FK -> users(id) ON DELETE CASCADE |
| original_url | text | Not Null |
| short_code | varchar(10) | Not Null, Unique |
| clicks | integer | Not Null, Default 0 |
| expired_at | timestamptz | Nullable |
| created_at | timestamptz | Not Null, Default now() |
| updated_at | timestamptz | Not Null, Default now() |

---

## Configuration

Create `.env` file in `backend/`:
```
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/url-shortener?sslmode=disable
JWT_SECRET=your_256_bit_secret_key_here
```

## Running the Server

```bash
cd backend
go run cmd/api/main.go
```

Server will run on `http://localhost:5000`