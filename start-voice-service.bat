@echo off
REM Start Voice-Narration Services with proper environment

echo.
echo ============================================
echo Voice-Narration Service Launcher
echo ============================================
echo.

REM Set environment variables
set VOICE_SERVICE_PORT=8002

echo Environment Variables:
echo  VOICE_SERVICE_PORT=%VOICE_SERVICE_PORT%
echo.

REM Run from the repository root, where Python finds the voice_narration package
cd /d "%~dp0"

echo ============================================
echo Starting Voice Service on port 8002
echo ============================================
echo.

python -m voice_narration.simple_voices

pause
