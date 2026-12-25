@echo off
title Node-RED - Smart Shoe Dryer
echo ============================================================
echo  Node-RED + Dashboard Smart Shoe Dryer
echo  Browser akan dibuka sendiri setelah Node-RED siap.
echo  Jangan tutup jendela ini selama demo.
echo ============================================================
echo.

rem Buka browser ~25 detik lagi (Node-RED butuh waktu start)
start "" /min cmd /c "timeout /t 25 /nobreak >nul & start http://localhost:1880/ui/chamber"

"C:\Users\Dzaky\AppData\Local\hermes\node\node-red.cmd"

echo.
echo Node-RED berhenti. Tekan tombol apa saja untuk menutup.
pause >nul