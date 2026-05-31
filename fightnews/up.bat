@echo off
setlocal

if "%~1"=="" (
  echo Bitte Commit-Message angeben, z.B.:
  echo up.bat "added win and lose function"
  exit /b 1
)

for /f "delims=" %%b in ('git branch --show-current') do set "BRANCH=%%b"
set "MESSAGE=%~1"

git add .
git diff --cached --quiet
if %errorlevel% equ 0 (
  echo Keine Aenderungen zum Committen.
) else (
  git commit -m "%MESSAGE%" || exit /b 1
)

git push -u origin "%BRANCH%"
