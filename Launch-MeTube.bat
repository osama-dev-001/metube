@echo off
title MeTube Launcher

netstat -ano | findstr ":8081" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo MeTube is already running.
) else (
    echo Starting MeTube server...
    start "MeTube Server" powershell -NoExit -ExecutionPolicy Bypass -File "C:\Personal\metube\start.ps1"
    timeout /t 3 /nobreak >nul
)

exit
