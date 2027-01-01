@echo off
cd /d "%~dp0"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
call npm run render
if not errorlevel 1 start "" "%~dp0out"
pause
