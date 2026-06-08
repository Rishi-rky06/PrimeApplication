# Scalability Note — Primetrade API

This document outlines the architectural decisions made for production readiness and the concrete path to scaling this system as traffic and complexity grow.

---

## Current Architecture

```
Client (React SPA)
      │  HTTPS
      ▼
  Nginx (reverse proxy + static files)
      │
      ▼
  Django / Gunicorn  ──►  PostgreSQL
```

The monolith is structured for clean extraction into microservices: each Django app (`users`, `products`) is self-contained with its own models, serializers, views, and URLs — no cross-app model imports.

---

## 1. Microservices Migration Path

**Phase 1 — Strangler Fig (Low risk)**

Extract apps into separate services behind an API Gateway without rewriting:

```
API Gateway (Kong / AWS API GW / Nginx)
    ├── /api/v1/auth/*      → Auth Service (Django users app)
    ├── /api/v1/products/*  → Product Service (Django products app)
    └── /api/v1/admin/*     → Admin Service
```

Each service gets its own:
- PostgreSQL schema or database instance
- Docker container
- Independent deployment pipeline

**Phase 2 — Protocol decoupling**

Introduce async messaging (RabbitMQ / Kafka) for cross-service events:
- `user.registered` → triggers welcome email service
- `product.deleted` → triggers inventory audit service

**Phase 3 — Domain-specific tech**

Replace Django services with the best tool for each domain:
- Auth: dedicated identity provider (Keycloak / Auth0)
- Products: FastAPI for high-throughput read APIs
- Search: Elasticsearch for full-text product search

---

## 2. Redis Caching Opportunities

| Use Case | TTL | Impact |
|---|---|---|
| Product list (GET /products/) | 60–300 s | Eliminates N read queries on popular pages |
| Individual product detail | 300 s | Instant response for repeat views |
| JWT token validation | Per token lifetime | Skip DB lookup on every authenticated request |
| User profile (GET /me/) | 120 s | Avoids user table hit on every API call |

**Implementation plan:**

```python
# settings/base.py
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": "redis://redis:6379/1",
        "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
    }
}

# In view:
from django.core.cache import cache

def get(self, request):
    key = f"products:page:{request.query_params.get('page', 1)}"
    cached = cache.get(key)
    if cached:
        return Response(cached)
    # ... fetch from DB ...
    cache.set(key, data, timeout=120)
```

**Cache invalidation strategy:** Write-through — any admin write (create/update/delete) sends a `cache.delete_pattern("products:*")` call. This is simple and safe for moderate write volumes.

---

## 3. Load Balancing Approach

```
                   ┌─────────────────────────┐
Internet ──► Nginx │  Upstream (round-robin) │
                   │  ┌─────┐ ┌─────┐ ┌─────┐│
                   │  │ G1  │ │ G2  │ │ G3  ││  (Gunicorn instances)
                   │  └──┬──┘ └──┬──┘ └──┬──┘│
                   └─────┼───────┼───────┼───┘
                          └───────┼───────┘
                                  ▼
                          PostgreSQL (Primary)
                          PostgreSQL (Read Replica) ◄── GET queries
```

**Key decisions:**

1. **Stateless workers**: JWT auth means no server-side session state. Any Gunicorn worker can handle any request — true horizontal scaling.

2. **Read replicas**: Route all `SELECT` queries to read replicas using Django's database routers:
   ```python
   # core/db_router.py
   class ReadReplicaRouter:
       def db_for_read(self, model, **hints):
           return "replica"
       def db_for_write(self, model, **hints):
           return "default"
   ```

3. **Auto-scaling**: On Kubernetes, configure Horizontal Pod Autoscaler on CPU/memory. On AWS, use ECS with Application Auto Scaling targeting 70% CPU utilization.

4. **Health checks**: Django responds to `GET /api/docs/` with 200 — use this as the ALB health check endpoint. Add a dedicated `GET /health/` view that checks DB connectivity for deeper checks.

---

## 4. Database Indexing Strategy

The Product model already defines strategic indexes:

```python
class Meta:
    indexes = [
        models.Index(fields=["name"]),              # name search
        models.Index(fields=["price"]),             # price range filters
        models.Index(fields=["is_deleted", "created_at"]),  # default list query
    ]
```

**Additional indexes to add as traffic grows:**

| Index | When | Query Pattern |
|---|---|---|
| `(is_deleted, price)` | Price filter traffic > 20% of queries | `WHERE is_deleted=false AND price BETWEEN x AND y` |
| `(created_by_id)` | "My products" feature added | `WHERE created_by_id = ?` |
| Full-text GIN on `(name, description)` | Search > 10 req/s | `WHERE to_tsvector(...) @@ query` |

**Monitoring:**

```sql
-- Find slow queries
SELECT query, calls, mean_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Unused indexes (waste write overhead)
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0;
```

---

## 5. Additional Production Considerations

**Connection pooling**: Add PgBouncer between Django and PostgreSQL to handle connection bursts without exhausting PostgreSQL's `max_connections`.

**Async tasks**: Offload slow operations (email, PDF export, bulk imports) to Celery + Redis. Django views return immediately, background workers process the job.

**Structured logging**: Replace Django's default logger with `structlog` for JSON logs, then ship to Datadog / ELK / CloudWatch for alerting and dashboards.

**API rate limiting**: Add `django-ratelimit` or handle it at the API Gateway layer to prevent abuse of auth endpoints (brute-force on `/auth/login/`).

**Docker deployment**:
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["gunicorn", "core.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "4"]
```

---

*Architecture designed for a team of 2–3 engineers maintaining a monolith that can be extracted into microservices without a big-bang rewrite.*
