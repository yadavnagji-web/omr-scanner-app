@echo off
title OMR Sheet Scanner - New Computer Setup
color 0A
echo ======================================================================
echo          OMR SHEET SCANNER - NEW COMPUTER SETUP & INSTALLER
echo      Designed by NAGJI YADAV SAKODARA (Helpline: 9982151938)
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.10, 3.11, or 3.12 from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)
echo [OK] Python detected.

echo.
echo [2/3] Installing required libraries (FastAPI, OpenCV, pywebview, etc.)...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [WARNING] Some packages failed to install. Please check your internet connection.
) else (
    echo [OK] All dependencies installed successfully.
)

echo.
echo [3/3] Creating Desktop Shortcut on this computer...
call Install_Desktop_Shortcut.bat

echo.
echo ======================================================================
echo                  SETUP COMPLETED SUCCESSFULLY!
echo  You can now start the software using the desktop icon:
echo                  "OMR Sheet Scanner"
echo ======================================================================
echo.
pause
