@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0"
title GOTHAM - HOST
if not exist "runtime\python.exe" (
  echo ERROR: Extract ALL files from the ZIP first.
  pause
  exit /b 2
)
"runtime\python.exe" -X utf8 "server.py" %* --open
set "EXITCODE=%ERRORLEVEL%"
if not "%EXITCODE%"=="0" (
  echo Host stopped with code %EXITCODE%.
  echo If port 8765 is already in use: START.bat --port 8767
  pause
)
popd
exit /b %EXITCODE%
