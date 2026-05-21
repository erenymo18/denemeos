@echo off
cd /d "C:\AI OS\frontend"
start "live-server" cmd /c "node ../apps/impeccable/skill/scripts/live-server.mjs"
timeout /t 2 /nobreak >nul
start "next-dev" cmd /c "npx next dev"
echo Servers started. Check http://localhost:3000
