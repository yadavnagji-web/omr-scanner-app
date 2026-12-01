@echo off
REM OMR Sheet Scanner - Native Desktop Launcher
REM Designed by NAGJI YADAV SAKODARA (Helpline: 9982151938)
cd /d "%~dp0"

REM Try pythonw first (runs completely detached without keeping a command prompt box)
if exist "C:\Users\hp\AppData\Local\Programs\Python\Python312\pythonw.exe" (
    start "" "C:\Users\hp\AppData\Local\Programs\Python\Python312\pythonw.exe" desktop_app.py
    exit
)

where pythonw >nul 2>&1
if %ERRORLEVEL% equ 0 (
    start "" pythonw desktop_app.py
    exit
)

REM Fallback to python in detached background and exit immediately
if exist "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" (
    start "" "C:\Users\hp\AppData\Local\Programs\Python\Python312\python.exe" desktop_app.py
    exit
)

start "" python desktop_app.py
exit
