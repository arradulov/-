@echo off
setlocal
cd /d "%~dp0"
echo Swagger: http://localhost:5268/swagger/index.html
echo Press Ctrl+C to stop the server.
if exist "Release\OilProductionAPI.exe" (
    cd Release
    OilProductionAPI.exe --urls http://localhost:5268
) else (
    dotnet run --project ".\OilProductionAPI\OilProductionAPI.csproj" --launch-profile http
)
if errorlevel 1 pause
