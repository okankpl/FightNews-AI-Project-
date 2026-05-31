@echo off
REM Startet Backend und Angular in zwei getrennten Fenstern.
REM Backend: liefert /api/... und aktualisiert den 12h-Cache.
REM Frontend: zeigt die Angular-App auf http://localhost:4200.

start "FightNews API" cmd /k "npm run api"
start "FightNews Angular" cmd /k "npm start"
