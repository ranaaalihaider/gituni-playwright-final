@echo off
cd /d "%~dp0"
title GitUni - Testing
node server.cjs --open
if errorlevel 1 pause
