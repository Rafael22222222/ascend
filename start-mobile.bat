@echo off
echo ========================================
echo   nua - Mobile Access Setup
echo ========================================
echo.
echo Starting development server with network access...
echo.
echo Your app will be available at:
echo   - Local: http://localhost:3000
echo   - Network: http://172.20.10.5:3000
echo.
echo Make sure to:
echo   1. Add your IP (172.20.10.5) to Firebase Authorized Domains
echo   2. Connect your phone to the same WiFi network
echo   3. Open http://172.20.10.5:3000 on your phone
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

npm run dev:network




