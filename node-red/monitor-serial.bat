@echo off
setlocal enabledelayedexpansion
title Serial Monitor - Smart Shoe Dryer

set "CLI=C:\Program Files\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe"

echo ============================================================
echo  Serial Monitor Smart Shoe Dryer  (port auto-deteksi)
echo  Baud 115200. Keluar: Ctrl+C di jendela ini, lalu Y.
echo  CATATAN: nutup jendela ini akan me-RESET ESP32.
echo ============================================================
echo.

rem Cari port COM pertama yang terdeteksi (board harus sudah dicolok)
set "PORT="
set "TMPLIST=%TEMP%\shoedryer-ports.txt"
"%CLI%" board list > "%TMPLIST%" 2>nul
for /f "tokens=1" %%p in ('findstr /r /c:"^COM" "%TMPLIST%"') do (
    if not defined PORT set "PORT=%%p"
)

if not defined PORT (
    echo [ERROR] Board tidak terdeteksi. Colok USB ESP32 dulu, lalu jalankan ulang file ini.
    echo.
    pause
    exit /b 1
)

echo Port terdeteksi: !PORT!
echo.
"%CLI%" monitor --port !PORT! --config baudrate=115200
echo.
echo Monitor berhenti.
pause