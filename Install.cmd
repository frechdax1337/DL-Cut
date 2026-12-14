@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1" -InstallMissing
if errorlevel 1 echo Installation fehlgeschlagen. Hinweise oben beachten.
pause
