@echo off
cd /d "%~dp0"
echo.
echo  NOTE: Building Next.js websites directly on Windows is not fully supported.
echo  The recommended Windows method is GitHub Actions (no installs needed):
echo  see docs\DEPLOYMENT.md, Method A.
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download the LTS version from https://nodejs.org, install it, then run this again.
  pause
  exit /b 1
)
set /p CONT=Try the direct Windows method anyway? Type Y and press Enter: 
if /i not "%CONT%"=="Y" exit /b 0
node scripts\deploy.mjs
pause
