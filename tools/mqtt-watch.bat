@echo off
title MQTT Watch - Smart Shoe Dryer
rem Nyadap semua topik ESP32 lewat WiFi (tanpa kabel USB).
rem Klik dua kali atau jalankan dari PowerShell/CMD mana pun.
rem Argumen opsional: alamat broker (default 127.0.0.1, pakai 192.168.137.1 dari HP/laptop lain)

set "SUB=C:\Program Files\mosquitto\mosquitto_sub.exe"
set "HOST=%~1"
if "%HOST%"=="" set "HOST=127.0.0.1"

if not exist "%SUB%" (
  echo [X] mosquitto_sub tidak ditemukan di "%SUB%"
  echo     Install Mosquitto dulu atau sesuaikan path di file ini.
  pause
  exit /b 1
)

echo ============================================================
echo  Broker : %HOST%:1883
echo  Topik  : shoedryer/esp32-01/#
echo  Tekan Ctrl+C untuk berhenti.
echo ============================================================
echo.
"%SUB%" -h %HOST% -p 1883 -t "shoedryer/esp32-01/#" -v
pause
