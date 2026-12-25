@echo off
:: Jalankan dengan KLIK KANAN -> Run as administrator
:: Setup firewall untuk demo Smart Shoe Dryer
title Setup Firewall - Smart Shoe Dryer

echo Mengatur rule firewall...

netsh advfirewall firewall set rule name="Mosquitto MQTT 1883" new remoteip=any >nul 2>&1
if errorlevel 1 (
  echo - Rule 1883 belum ada, membuat baru...
  netsh advfirewall firewall add rule name="Mosquitto MQTT 1883" dir=in action=allow protocol=TCP localport=1883 remoteip=any >nul
) else (
  echo - Rule 1883: remote jadi Any
)

netsh advfirewall firewall show rule name="Node-RED Dashboard 1880" >nul 2>&1
if errorlevel 1 (
  netsh advfirewall firewall add rule name="Node-RED Dashboard 1880" dir=in action=allow protocol=TCP localport=1880 remoteip=any >nul
  echo - Rule 1880 dibuat
) else (
  netsh advfirewall firewall set rule name="Node-RED Dashboard 1880" new remoteip=any >nul
  echo - Rule 1880: remote jadi Any
)

echo.
echo Selesai. Result:
netsh advfirewall firewall show rule name="Mosquitto MQTT 1883" | findstr /i "RemoteIP Action Enabled"
netsh advfirewall firewall show rule name="Node-RED Dashboard 1880" | findstr /i "RemoteIP Action Enabled"
echo.
pause