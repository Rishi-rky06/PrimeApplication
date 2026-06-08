# Primetrade — Scalable REST API with Auth & RBAC

A production-quality Django + React application featuring JWT authentication, role-based access control, and a full product CRUD module — built for the Primetrade.ai Backend Developer Intern assignment.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 5, Django REST Framework |
| Auth | SimpleJWT (JWT + Refresh + Blacklist) |
| Database | PostgreSQL |
| API Docs | drf-spectacular (Swagger UI + ReDoc) |
| Frontend | React 18 + Vite |
| HTTP Client | Axios (with auto-refresh interceptor) |

---

## Project Structure

```
primetrade/
├── backend/
│   ├── core/                    # Django project (settings, urls, wsgi)
│   │   └── settings/
│   │       ├── base.py          # Shared settings
│   │       ├── development.py   # Dev overrides (DEBUG=True)
│   │       └── production.py    # Prod overrides (HTTPS, HSTS)
│   ├── apps/
│   │   ├── users/               # Auth app — custom User model, JWT views
│   │   └── products/            # Products CRUD with soft delete
│   ├── common/                  # Shared utilities
│   │   ├── exceptions.py        # Consistent error envelope
│   │   ├── pagination.py        # Paginated response with meta
│   │   └── responses.py         # success_response / error_response helpers
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api/                 # Axios instance + auth/products API calls
│       ├── context/             # AuthContext (user state, login/logout)
│       ├── components/          # Navbar, ProtectedRoute, ProductForm, Toast
│       └── pages/               # Login, Register, Dashboard
├── postman/
│   └── primetrade_collection.json
├── setup_venv.ps1               # One-command setup (PowerShell)
├── setup_venv.bat               # One-command setup (CMD)
├── README.md
└── SCALABILITY.md
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- PostgreSQL 14+
- Node.js 18+ (for frontend)

### 1 — Clone & Setup Virtual Environment

```powershell
# PowerShell
git clone <your-repo-url>
cd primetrade
.\setup_venv.ps1
```

```cmd
# Or CMD
setup_venv.bat
```

This creates `backend\.venv`, installs all dependencies, and copies `.env.example` → `.env`.

### 2 — Configure Environment

Edit `backend\.env`:

```env
SECRET_KEY=your-very-secret-key-change-this-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=primetrade_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432

ACCESS_TOKEN_LIFETIME_MINUTES=60
REFRESH_TOKEN_LIFETIME_DAYS=7
```

### 3 — Create PostgreSQL Database

```sql
CREATE DATABASE primetrade_db;
```

### 4 — Run Migrations & Create Superuser

```powershell
backend\.venv\Scripts\Activate.ps1
cd backend
python manage.py migrate
python manage.py createsuperuser
```

The `createsuperuser` command will prompt for email, first name, last name, and password.
The superuser is automatically assigned the `admin` role.

### 5 — Run Backend

```powershell
python manage.py runserver
```

Backend runs at: **http://localhost:8000**

### 6 — Run Frontend

```powershell
cd ..\frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## API Documentation

| URL | Description |
|---|---|
| http://localhost:8000/api/docs/ | Swagger UI (interactive) |
| http://localhost:8000/api/redoc/ | ReDoc documentation |
| http://localhost:8000/api/schema/ | Raw OpenAPI JSON |

---

## API Reference

### Base URL
```
http://localhost:8000/api/v1/
```

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register/` | None | Register new user |
| POST | `/auth/login/` | None | Login — get access + refresh tokens |
| POST | `/auth/logout/` | Bearer | Blacklist refresh token |
| GET | `/auth/me/` | Bearer | Get current user profile |
| PATCH | `/auth/me/` | Bearer | Update current user profile |
| POST | `/auth/token/refresh/` | None | Refresh access token |

### Product Endpoints

| Method | Endpoint | Auth | Admin Only | Description |
|---|---|---|---|---|
| GET | `/products/` | Bearer | No | List products (paginated, searchable) |
| POST | `/products/` | Bearer | Yes | Create product |
| GET | `/products/{id}/` | Bearer | No | Retrieve product |
| PATCH | `/products/{id}/` | Bearer | Yes | Partial update |
| PUT | `/products/{id}/` | Bearer | Yes | Full update |
| DELETE | `/products/{id}/` | Bearer | Yes | Soft delete |

### Query Parameters (List Products)

| Parameter | Type | Description |
|---|---|---|
| `search` | string | Search in name & description |
| `min_price` | number | Filter by minimum price |
| `max_price` | number | Filter by maximum price |
| `in_stock` | boolean | Show only in-stock items |
| `ordering` | string | `name`, `price`, `stock`, `created_at` (prefix `-` for desc) |
| `page` | integer | Page number (default: 1) |
| `page_size` | integer | Results per page (default: 10, max: 100) |

### Response Envelope

All responses follow a consistent structure:

**Success:**
```json
{
  "success": true,
  "message": "Products retrieved.",
  "meta": { "total": 42, "page": 1, "page_size": 10, "total_pages": 5, "next": "...", "previous": null },
  "data": [ ... ]
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "price": ["Price must be greater than zero."],
    "name": ["This field is required."]
  }
}
```

---

## Role-Based Access Control

| Action | User (default) | Admin |
|---|---|---|
| View products | Yes | Yes |
| Create product | No | Yes |
| Update product | No | Yes |
| Delete product | No | Yes |
| Manage own profile | Yes | Yes |

Roles are embedded in the JWT payload for frontend use:
```json
{ "user_id": 1, "email": "user@example.com", "role": "admin", "full_name": "Jane Doe" }
```

---

## Security Features

- **Password hashing**: Django's PBKDF2-SHA256 (configurable to Argon2)
- **JWT tokens**: Short-lived access tokens (60 min) + rotating refresh tokens (7 days)
- **Token blacklisting**: Logout invalidates the refresh token server-side
- **Input validation**: Serializer-level + Django password validators
- **CORS**: Restricted to known frontend origins
- **Environment secrets**: All sensitive config via `python-decouple` — never hardcoded
- **Production settings**: HSTS, SSL redirect, secure cookies, XSS filter, clickjacking protection

---

## Django Admin

Access at: **http://localhost:8000/admin/**

Log in with your superuser credentials to:
- Manage users and assign roles
- View all products (including soft-deleted)
- Restore soft-deleted products

---

## Postman Collection

Import `postman/primetrade_collection.json` into Postman.

The collection includes:
- Collection-level Bearer auth (auto-populated by Login/Register test scripts)
- All endpoints with example request bodies
- Automated test assertions
- `{{product_id}}` variable auto-set after Create Product

---

## Running Tests (optional extension)

```powershell
cd backend
python manage.py test apps.users apps.products
```
