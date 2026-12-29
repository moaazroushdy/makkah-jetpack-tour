@echo off
chcp 65001 >nul
title رحلة النور - مكة بالجيت باك
cd /d "%~dp0game"
echo Starting Makkah Jetpack Tour...
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8124/
  python -m http.server 8124
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    start "" http://localhost:8124/
    py -m http.server 8124
  ) else (
    echo Python not found - install Python or open game\index.html via a local server.
    pause
  )
)
