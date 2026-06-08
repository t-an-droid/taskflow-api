# TaskFlow API

A production-structured REST API built with Node.js, Express, and MongoDB. Features JWT authentication with refresh token rotation, role-based access control, and live Swagger documentation.

## Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **Auth**: JWT (access + refresh token rotation), bcryptjs
- **Validation**: express-validator
- **Docs**: Swagger UI at `/docs`
- **Frontend**: React 18 + Vite, React Router v6, Axios

---

## Project Structure

```
taskflow/
├── backend/
│   └── src/
│       ├── config/         # DB connection, Swagger spec
│       ├── controllers/    # Route logic (auth, tasks, admin)
│       ├── middleware/     # Auth, error handler, validator
│       ├── models/         # Mongoose schemas
│       ├── routes/v1/      # Versioned API routes
│       ├── utils/          # JWT helpers, response formatter
│       ├── validators/     # express-validator rule sets
│       ├── app.js          # Express app setup
│       └── server.js       # Entry point
└── frontend/
    └── src/
        ├── components/     # ProtectedRoute, TaskModal
        ├── context/        # AuthContext (global auth state)
        ├── pages/          # AuthPage, Dashboard, AdminPanel
        └── services/       # api.js (axios instance + interceptors)
```

---

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI and JWT secrets
npm install
npm run dev
```

Server starts on `http://localhost:5000`

**Verify:**
- Health check: `GET http://localhost:5000/health`
- API docs: `http://localhost:5000/docs`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI starts on `http://localhost:5173`

The Vite dev server proxies all `/api` requests to `localhost:5000` — no CORS issues in development.

---

## API Reference

Interactive docs available at `http://localhost:5000/docs` once the server is running.

### Base URL
```
http://localhost:5000/api/v1
```

### Auth Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Login, get access + refresh tokens |
| POST | `/auth/refresh` | No | Rotate tokens using refresh token |
| POST | `/auth/logout` | Yes | Invalidate refresh token |
| GET | `/auth/me` | Yes | Get current user profile |

### Task Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/tasks` | Yes | List tasks (paginated, filterable) |
| POST | `/tasks` | Yes | Create a task |
| GET | `/tasks/:id` | Yes | Get task by ID |
| PATCH | `/tasks/:id` | Yes | Update task |
| DELETE | `/tasks/:id` | Yes | Delete task |

Users only see their own tasks. Admins see all tasks.

### Admin Endpoints (admin role required)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/admin/stats` | Platform stats |
| GET | `/admin/users` | All users |
| PATCH | `/admin/users/:id/role` | Update user role |
| PATCH | `/admin/users/:id/deactivate` | Deactivate user |

---

## Auth Flow

```
Register/Login  →  { accessToken (15m), refreshToken (7d) }
                         ↓
             Attach as: Authorization: Bearer <accessToken>
                         ↓
             Token expired?  →  POST /auth/refresh
                                  ↓
                         New token pair issued
                         Old refresh token invalidated
```

This is refresh token rotation — each refresh issues a new pair, so leaked tokens have a tight validity window.

---

## Response Shape

Every response, success or error, follows this structure:

```json
{
  "success": true,
  "message": "Tasks retrieved",
  "data": { ... }
}
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Invalid email format" }]
}
```

---

## Roles

| Capability | user | admin |
|-----------|------|-------|
| CRUD own tasks | yes | yes |
| View all tasks | no | yes |
| Delete any task | no | yes |
| Access /admin routes | no | yes |
| Manage user roles | no | yes |

---

## Security

- Passwords hashed with bcrypt (cost factor 12)
- JWT secrets stored in environment variables
- Refresh token stored server-side (DB) — allows forced invalidation on logout
- Rate limiting: 100 req/15min globally, 10 req/15min on auth routes
- Helmet for HTTP security headers
- Input sanitization via express-validator on every mutating route
- Request body size limited to 10kb

---

## Scalability Notes

This project is structured to scale horizontally:

**Modular architecture** — each domain (auth, tasks, admin) is fully self-contained. Adding a new module means creating a controller, route file, and validator — nothing else needs to touch it.

**Stateless JWT** — API servers can be replicated without session sharing. Refresh tokens are stored in the database, so any node can validate them.

**Database indexing** — Task model has compound indexes on `(owner, status)` and `(owner, priority)` for the most common query patterns.

**Caching (next step)** — Read-heavy endpoints like `/tasks` and `/admin/stats` are natural candidates for Redis caching with a short TTL. The controller layer is clean enough to add this without structural changes.

**Containerization** — The separation of `app.js` (Express setup) and `server.js` (process bootstrap) makes this straightforward to Dockerize. A `Dockerfile` and `docker-compose.yml` with a MongoDB service can be added with no code changes.

**Load balancing** — Since the API is fully stateless (JWT, no sticky sessions), it can sit behind any reverse proxy (Nginx, AWS ALB) without configuration changes.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Access token signing key | — |
| `JWT_REFRESH_SECRET` | Refresh token signing key | — |
| `JWT_EXPIRES_IN` | Access token TTL | 15m |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | 7d |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | 900000 |
| `RATE_LIMIT_MAX` | Max requests per window | 100 |
