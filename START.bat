@echo off
cd /d "%~dp0"
py -3 --version >nul 2>&1
if errorlevel 1 (
  python server.py
) else (
  py -3 server.py
)
pause
