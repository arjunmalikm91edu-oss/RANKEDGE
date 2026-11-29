@echo off
title RankEdge
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed. Download it from https://nodejs.org
    pause
    exit /b
)

if not exist node_modules (
    echo Installing backend packages...
    call npm install
)

if not exist client\node_modules (
    echo Installing frontend packages...
    cd client
    call npm install
    cd ..
)

start "RankEdge Backend" cmd /k "node server/server.js"
timeout /t 3 /nobreak >nul
cd client
call npm start
pause
