# Frontend Documentation - URL Shortener

## Project Structure
```
web/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── favicon.ico
│   └── globals.css
├── next.config.ts
├── package.json
├── tsconfig.json
└── next-env.d.ts
```

## Current State
The frontend is a basic Next.js 14 App Router template with:
- Home page (`app/page.tsx`) - Welcome page with links to Next.js learning resources
- Root layout (`app/layout.tsx`) - Global CSS and font configuration (Geist font)

## API Integration Points

The frontend should connect to the Go backend API at `http://localhost:5000`. Key endpoints:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT token

### URL Management (protected routes)
- `POST /api/urls/` - Create short URL
- `GET /api/urls/` - Get user's URLs
- `GET /api/urls/[id]` - Get URL by ID
- `PUT /api/urls/[id]` - Update URL
- `DELETE /api/urls/[id]` - Delete URL
- `GET /:code` - Public redirect (no auth required)

### Authentication Flow
1. User registers/login via auth forms
2. JWT token stored in localStorage or sessionStorage
3. Token included in `Authorization: Bearer <token>` header for protected routes
4. Unauthenticated access to `/api/urls*` returns 401

### Pages to Implement
Based on the API, the following pages should be created:

1. **Login Page** (`app/login/page.tsx`)
   - Form with email and password
   - On success: store token, redirect to dashboard

2. **Register Page** (`app/register/page.tsx`)
   - Form with username, email, password
   - On success: redirect to login

3. **Dashboard Page** (`app/dashboard/page.tsx`)
   - Protected route (check auth token)
   - List user's short URLs
   - Create new short URL form
   - Delete/Edit URL options

4. **Redirect Page** (`app/[code]/page.tsx`)
   - Dynamic route for short codes
   - On access: redirect to original URL or show error

5. **Not Found Page** (`app/404/page.tsx`)

## Technology Stack
- **Next.js 14** with App Router
- **React** for UI
- **Tailwind CSS** (configured in globals.css)
- **TypeScript** for type safety
- **Axios** or **Fetch** for API calls

## Example API Call Pattern

```tsx
// With auth token
const response = await fetch('/api/urls/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({ original_url: 'https://example.com' })
});

const data = await response.json();
```

## Note on Authentication Middleware
The backend uses Gin-gonic with JWT middleware. The frontend must:
1. Obtain token from `/api/auth/login` response
2. Include it in `Authorization: Bearer <token>` header
3. Handle 401 responses by clearing token and redirecting to login

## Current Limitations
- No authentication UI implemented yet in frontend
- No API service layer or hooks set up
- No error handling or loading states
- No responsive design beyond Tailwind defaults

## Next Steps for Frontend
1. Create authentication pages (login/register)
2. Implement API service layer
3. Build dashboard with URL list and create form
4. Add protected route middleware
5. Test end-to-end flow