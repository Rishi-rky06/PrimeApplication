@echo off
REM Primetrade Backend - Virtual Environment Setup Script (Windows CMD)
REM Run from the project root: setup_venv.bat

echo === Primetrade Backend Setup ===

python --version >nul 2>&1
if errorlevel 1 (
    echo Python not found. Please install Python 3.11+ from python.org
    exit /b 1
)

echo Creating virtual environment at backend\.venv ...
python -m venv backend\.venv

echo Activating virtual environment...
call backend\.venv\Scripts\activate.bat

echo Upgrading pip...
python -m pip install --upgrade pip --quiet

echo Installing dependencies...
pip install -r backend\requirements.txt

if not exist backend\.env (
    copy backend\.env.example backend\.env
    echo .env created from .env.example
    echo IMPORTANT: Edit backend\.env with your database credentials.
) else (
    echo .env already exists, skipping.
)

echo.
echo === Setup Complete ===
echo Next steps:
echo   1. Edit backend\.env with your PostgreSQL credentials
echo   2. Activate venv: backend\.venv\Scripts\activate.bat
echo   3. cd backend
echo   4. python manage.py migrate
echo   5. python manage.py createsuperuser
echo   6. python manage.py runserver
