@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0"
title GOTHAM - JOIN
if not exist "runtime\python.exe" (
  echo ERROR: Extract ALL files from the ZIP first.
  pause
  exit /b 2
)
"runtime\python.exe" -X utf8 "join.py" %*
set "EXITCODE=%ERRORLEVEL%"
if not "%EXITCODE%"=="0" pause
popd
exit /b %EXITCODE%
