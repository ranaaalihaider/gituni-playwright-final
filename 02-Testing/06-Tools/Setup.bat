@echo off
cd /d "%~dp0"
node -v || (echo Install Node.js 24 first. & pause & exit /b 1)
node -e "require('./playwright.cjs')" 2>nul || call npm install --ignore-scripts --no-audit --no-fund
echo For local tests select your project in dashboard Settings.
if exist "node_modules\playwright-core\cli.js" node node_modules\playwright-core\cli.js install ffmpeg
echo Use Microsoft Edge for browser tests.
pause
