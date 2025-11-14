@echo off
echo.
echo ========================================
echo   Starting Next.js + ngrok Tunnel
echo ========================================
echo.
echo Step 1: Starting Next.js server...
echo.

start "Next.js Server" cmd /k "npm run dev:network"

timeout /t 5 /nobreak >nul

echo.
echo Step 2: Starting ngrok tunnel...
echo.
echo IMPORTANT: Make sure ngrok is installed!
echo Download from: https://ngrok.com/download
echo.

start "ngrok Tunnel" cmd /k "ngrok http 3000"

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo 1. Check the ngrok window for your public URL
echo 2. It will look like: https://abc123.ngrok.io
echo 3. Add this domain to Firebase Authorized Domains
echo 4. Share the URL with your friends!
echo.
echo Press any key to close this window...
pause >nul


