@echo off
echo ===============================================
echo   StreamSphere - Full-Stack Video Platform
echo ===============================================
echo.
echo Starting Backend Server...
echo.

cd backend
start cmd /k "npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo Starting Frontend Server...
echo.

cd ..
start cmd /k "python -m http.server 8000"

echo.
echo ===============================================
echo   Servers Starting...
echo ===============================================
echo.
echo Backend:  http://localhost:3000
echo Frontend: http://localhost:8000
echo.
echo Waiting for servers to initialize...
echo.

timeout /t 5 /nobreak > nul

echo Opening application in browser...
start http://localhost:8000

echo.
echo ===============================================
echo   StreamSphere is Running!
echo ===============================================
echo.
echo Press any key to exit this window...
echo (Servers will continue running in separate windows)
pause > nul
