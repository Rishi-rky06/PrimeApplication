from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


def api_root(request):
    b = request.build_absolute_uri("/").rstrip("/")
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Primetrade API</title>
  <style>
    *,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
    body{{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
         background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);
         min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}}
    .card{{background:#fff;border-radius:16px;padding:40px 44px;max-width:680px;width:100%;
           box-shadow:0 20px 60px rgba(0,0,0,0.2)}}
    .header{{display:flex;align-items:center;gap:14px;margin-bottom:32px;padding-bottom:24px;
             border-bottom:1px solid #f1f5f9}}
    .logo{{font-size:36px}}
    h1{{font-size:26px;font-weight:800;color:#1e293b}}
    h1 span{{color:#6366f1}}
    .badge{{padding:4px 12px;border-radius:99px;background:#ede9fe;color:#7c3aed;
            font-size:12px;font-weight:700;letter-spacing:.5px;margin-left:8px}}
    .section{{margin-bottom:24px}}
    .section-title{{font-size:11px;font-weight:700;color:#94a3b8;letter-spacing:1px;
                   text-transform:uppercase;margin-bottom:10px}}
    .links{{display:flex;flex-direction:column;gap:6px}}
    .link-row{{display:flex;align-items:center;gap:10px;padding:10px 14px;
               border-radius:8px;border:1px solid #f1f5f9;text-decoration:none;
               transition:background .15s,border-color .15s}}
    .link-row:hover{{background:#f8fafc;border-color:#e2e8f0}}
    .method{{font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;
             min-width:46px;text-align:center}}
    .get{{background:#dbeafe;color:#1d4ed8}}
    .post{{background:#dcfce7;color:#15803d}}
    .patch{{background:#fef9c3;color:#a16207}}
    .del{{background:#fee2e2;color:#b91c1c}}
    .link-name{{font-size:13px;font-weight:600;color:#374151;min-width:130px}}
    .link-url{{font-size:12px;color:#6366f1;font-family:monospace;word-break:break-all}}
    .docs-grid{{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}}
    .doc-card{{padding:14px;border-radius:10px;text-decoration:none;text-align:center;
               border:1px solid #e2e8f0;transition:transform .15s,box-shadow .15s}}
    .doc-card:hover{{transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,0.08)}}
    .doc-icon{{font-size:22px;display:block;margin-bottom:6px}}
    .doc-label{{font-size:13px;font-weight:700;color:#1e293b;display:block}}
    .doc-sub{{font-size:11px;color:#64748b;margin-top:2px}}
    .swagger{{background:#f0fdf4;border-color:#bbf7d0}}
    .redoc{{background:#eff6ff;border-color:#bfdbfe}}
    .schema{{background:#fdf4ff;border-color:#e9d5ff}}
    .admin-link{{display:flex;align-items:center;gap:10px;padding:12px 16px;
                 border-radius:8px;background:#fff7ed;border:1px solid #fed7aa;
                 text-decoration:none;transition:background .15s}}
    .admin-link:hover{{background:#ffedd5}}
    .admin-link span{{font-size:13px;font-weight:600;color:#c2410c}}
    .admin-url{{font-size:12px;color:#ea580c;font-family:monospace;margin-left:auto}}
    .footer{{margin-top:28px;padding-top:20px;border-top:1px solid #f1f5f9;
             display:flex;justify-content:space-between;align-items:center}}
    .footer p{{font-size:12px;color:#94a3b8}}
  </style>
</head>
<body>
<div class="card">
  <div class="header">
    <span class="logo">⬡</span>
    <div>
      <h1>Primetrade <span>API</span><span class="badge">v1</span></h1>
      <p style="font-size:13px;color:#64748b;margin-top:3px">Scalable REST API · JWT Auth · Role-Based Access</p>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Authentication</div>
    <div class="links">
      <a class="link-row" href="{b}/api/v1/auth/register/" target="_blank">
        <span class="method post">POST</span>
        <span class="link-name">Register</span>
        <span class="link-url">/api/v1/auth/register/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/auth/login/" target="_blank">
        <span class="method post">POST</span>
        <span class="link-name">Login</span>
        <span class="link-url">/api/v1/auth/login/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/auth/me/" target="_blank">
        <span class="method get">GET</span>
        <span class="link-name">My Profile</span>
        <span class="link-url">/api/v1/auth/me/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/auth/token/refresh/" target="_blank">
        <span class="method post">POST</span>
        <span class="link-name">Refresh Token</span>
        <span class="link-url">/api/v1/auth/token/refresh/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/auth/logout/" target="_blank">
        <span class="method post">POST</span>
        <span class="link-name">Logout</span>
        <span class="link-url">/api/v1/auth/logout/</span>
      </a>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Products</div>
    <div class="links">
      <a class="link-row" href="{b}/api/v1/products/" target="_blank">
        <span class="method get">GET</span>
        <span class="link-name">List Products</span>
        <span class="link-url">/api/v1/products/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/products/" target="_blank">
        <span class="method post">POST</span>
        <span class="link-name">Create Product</span>
        <span class="link-url">/api/v1/products/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/products/1/" target="_blank">
        <span class="method get">GET</span>
        <span class="link-name">Get Product</span>
        <span class="link-url">/api/v1/products/{{id}}/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/products/1/" target="_blank">
        <span class="method patch">PATCH</span>
        <span class="link-name">Update Product</span>
        <span class="link-url">/api/v1/products/{{id}}/</span>
      </a>
      <a class="link-row" href="{b}/api/v1/products/1/" target="_blank">
        <span class="method del">DELETE</span>
        <span class="link-name">Delete Product</span>
        <span class="link-url">/api/v1/products/{{id}}/</span>
      </a>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Documentation</div>
    <div class="docs-grid">
      <a class="doc-card swagger" href="{b}/api/docs/" target="_blank">
        <span class="doc-icon">📋</span>
        <span class="doc-label">Swagger UI</span>
        <span class="doc-sub">Interactive explorer</span>
      </a>
      <a class="doc-card redoc" href="{b}/api/redoc/" target="_blank">
        <span class="doc-icon">📖</span>
        <span class="doc-label">ReDoc</span>
        <span class="doc-sub">Full reference</span>
      </a>
      <a class="doc-card schema" href="{b}/api/schema/" target="_blank">
        <span class="doc-icon">🔧</span>
        <span class="doc-label">OpenAPI</span>
        <span class="doc-sub">Raw schema JSON</span>
      </a>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Administration</div>
    <a class="admin-link" href="{b}/admin/" target="_blank">
      <span>🔐</span>
      <span style="font-size:13px;font-weight:600;color:#c2410c">Django Admin Panel</span>
      <span class="admin-url">/admin/</span>
    </a>
  </div>

  <div class="footer">
    <p>Django 5 · DRF · SimpleJWT · PostgreSQL</p>
    <p>Primetrade.ai — Backend Intern Assignment</p>
  </div>
</div>
</body>
</html>"""
    return HttpResponse(html)


urlpatterns = [
    path("", api_root, name="api-root"),
    path("admin/", admin.site.urls),

    # API v1
    path("api/v1/auth/", include("apps.users.urls")),
    path("api/v1/", include("apps.products.urls")),

    # API Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]
