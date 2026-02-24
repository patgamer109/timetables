@echo off
echo ========================================
echo  Gestione Orari Dipendenti
echo ========================================
echo.
echo Avvio del server e apertura dell'applicazione...
echo.

REM Avvia il server Python in background
start "Server Orari Dipendenti" python C:\prove\timetables\server.py

REM Attendi 2 secondi per dare tempo al server di avviarsi
timeout /t 2 /nobreak >nul

REM Apri il browser all'indirizzo del server con identificazione della finestra
start "Gestione Orari Dipendenti" http://localhost:8087

echo.
echo Server avviato e browser aperto!
echo Per fermare l'applicazione, esegui ferma_tutto.bat
echo.
