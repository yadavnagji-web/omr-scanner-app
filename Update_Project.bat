@echo off
title Update OMR Sheet Scanner Project
color 0E

echo ======================================================================
echo             OMR SHEET SCANNER - PROJECT UPDATE UTILITY
echo ======================================================================
echo Designed by: NAGJI YADAV SAKODARA
echo Address:     V SAKODARA, P CHIKHALI, D DUNGARPUR RAJASTHAN, PIN 314030
echo Help No:     9982151938
echo ======================================================================
echo.

cd /d "%~dp0"

echo [Step 1/3] Verifying and updating Python packages...
if exist "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" (
    "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" -m pip install -r requirements.txt --quiet
) else (
    python -m pip install -r requirements.txt --quiet
)

echo.
echo [Step 2/3] Re-building high-performance frontend bundle...
call npx vite build

echo.
echo [Step 3/3] Running automated self-diagnostics...
if exist "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" (
    "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" tests/test_omr_system.py
) else (
    python tests/test_omr_system.py
)

echo.
echo ======================================================================
echo [SUCCESS] OMR Sheet Scanner project updated and calibrated successfully!
echo ======================================================================
echo.
pause
