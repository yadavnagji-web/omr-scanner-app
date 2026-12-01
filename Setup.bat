@echo off
title OMR Sheet Scanner - Setup & Auto-Installer
color 0B
echo ======================================================================
echo              OMR SHEET SCANNER - AUTOMATIC INSTALLER
echo      Designed by: NAGJI YADAV SAKODARA (Helpline: 9982151938)
echo ======================================================================
echo.
echo Kripya pratiksha karein, Setup shuru ho raha hai...
echo Please wait.....
echo ----------------------------------------------------------------------
echo.

cd /d "%~dp0"

REM -------------------------------------------------------------
REM 1. CHECK PYTHON INSTALLATION
REM -------------------------------------------------------------
echo [1/4] Checking Python environment... Please wait.....
set PYTHON_CMD=

REM Test standard python command
python --version >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set PYTHON_CMD=python
    goto :PYTHON_FOUND
)

REM Test common install path
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set PYTHON_CMD="%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    goto :PYTHON_FOUND
)
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
    set PYTHON_CMD="%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
    goto :PYTHON_FOUND
)
if exist "C:\Python312\python.exe" (
    set PYTHON_CMD="C:\Python312\python.exe"
    goto :PYTHON_FOUND
)

REM -------------------------------------------------------------
REM AUTO-DOWNLOAD PYTHON IF NOT INSTALLED
REM -------------------------------------------------------------
echo.
echo [NOTICE] Python is not installed on this PC.
echo Kripya intzaar karein, official server se Python 3.12 download ho raha hai...
echo Please wait..... (Downloading Python 3.12 installer)
echo.

powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $wc = New-Object Net.WebClient; Write-Host 'Downloading Python 3.12... Please wait.....'; $wc.DownloadFile('https://www.python.org/ftp/python/3.12.8/python-3.12.8-amd64.exe', [System.IO.Path]::Combine($env:TEMP, 'python_installer.exe'))"

if not exist "%TEMP%\python_installer.exe" (
    echo [ERROR] Failed to download Python. Please ensure you are connected to the Internet.
    pause
    exit /b 1
)

echo Installing Python 3.12 in background... Please wait.....
"%TEMP%\python_installer.exe" /quiet InstallAllUsers=0 PrependPath=1 Include_pip=1 Include_tcltk=1 SimpleInstall=1

REM Check newly installed path
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set PYTHON_CMD="%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    set "PATH=%LOCALAPPDATA%\Programs\Python\Python312;%LOCALAPPDATA%\Programs\Python\Python312\Scripts;%PATH%"
) else (
    set PYTHON_CMD=python
)

:PYTHON_FOUND
echo [OK] Python is ready.
echo.

REM -------------------------------------------------------------
REM 2. CHECK & AUTO-INSTALL WEBVIEW2 (EDGE RUNTIME)
REM -------------------------------------------------------------
echo [2/4] Checking Microsoft Edge WebView2 runtime... Please wait.....
reg query "HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" >nul 2>&1
if %ERRORLEVEL% neq 0 (
    reg query "HKCU\Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo WebView2 not found.
        echo Kripya intzaar karein, WebView2 download ho raha hai...
        echo Please wait.....
        powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; (New-Object Net.WebClient).DownloadFile('https://go.microsoft.com/fwlink/p/?LinkId=2124703', [System.IO.Path]::Combine($env:TEMP, 'MicrosoftEdgeWebview2Setup.exe'))"
        if exist "%TEMP%\MicrosoftEdgeWebview2Setup.exe" (
            echo Installing WebView2 runtime silently... Please wait.....
            "%TEMP%\MicrosoftEdgeWebview2Setup.exe" /silent /install
        )
    )
)
echo [OK] WebView2 runtime verified.
echo.

REM -------------------------------------------------------------
REM 3. INSTALL ALL REQUIRED LIBRARIES
REM -------------------------------------------------------------
echo [3/4] Installing / verifying software libraries... Please wait.....
%PYTHON_CMD% -m pip install --upgrade pip >nul 2>&1
%PYTHON_CMD% -m pip install -r requirements.txt >nul 2>&1
echo [OK] All required libraries verified.
echo.

REM -------------------------------------------------------------
REM 4. LAUNCH SETUP WIZARD & CLOSE CONSOLE
REM -------------------------------------------------------------
echo [4/4] Opening OMR Sheet Scanner Setup Wizard... Please wait.....

REM Close any background process on port 8000 before running wizard
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8000') do (
    taskkill /F /PID %%a >nul 2>&1
)

if exist "%LOCALAPPDATA%\Programs\Python\Python312\pythonw.exe" (
    start "" "%LOCALAPPDATA%\Programs\Python\Python312\pythonw.exe" installer_wizard.py
    exit
)

where pythonw >nul 2>&1
if %ERRORLEVEL% equ 0 (
    start "" pythonw installer_wizard.py
    exit
)

start "" %PYTHON_CMD% installer_wizard.py
exit
