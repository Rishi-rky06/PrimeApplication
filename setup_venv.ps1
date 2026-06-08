# Primetrade Backend - Virtual Environment Setup Script (PowerShell)
# Run from the project root: .\setup_venv.ps1

$ErrorActionPreference = "Stop"

Write-Host "=== Primetrade Backend Setup ===" -ForegroundColor Cyan

# Check Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "Found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "Python not found. Please install Python 3.11+ from python.org" -ForegroundColor Red
    exit 1
}

# Create venv inside backend/
Write-Host "`nCreating virtual environment at backend\.venv ..." -ForegroundColor Yellow
python -m venv backend\.venv

# Activate
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& "backend\.venv\Scripts\Activate.ps1"

# Upgrade pip
Write-Host "Upgrading pip..." -ForegroundColor Yellow
python -m pip install --upgrade pip --quiet

# Install dependencies
Write-Host "Installing dependencies from requirements.txt..." -ForegroundColor Yellow
pip install -r backend\requirements.txt

# Copy .env
if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "`n.env file created from .env.example" -ForegroundColor Green
    Write-Host "IMPORTANT: Edit backend\.env and set your database credentials." -ForegroundColor Yellow
} else {
    Write-Host "`n.env already exists, skipping copy." -ForegroundColor Cyan
}

Write-Host "`n=== Setup Complete ===" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Edit backend\.env with your PostgreSQL credentials"
Write-Host "  2. Activate venv: backend\.venv\Scripts\Activate.ps1"
Write-Host "  3. cd backend"
Write-Host "  4. python manage.py migrate"
Write-Host "  5. python manage.py createsuperuser"
Write-Host "  6. python manage.py runserver"
