@echo off
REM ─────────────────────────────────────────────────────────────────────────────
REM Work Progress Tracker — Self-Updater (Windows)
REM Run this script to update the skill to the latest version from GitHub.
REM Your data at %USERPROFILE%\.bob\work-tracker\ is NEVER touched.
REM ─────────────────────────────────────────────────────────────────────────────

setlocal enabledelayedexpansion

set REPO_ZIP=https://github.com/Cruciatus-code/dear-desk-diary/archive/refs/heads/main.zip
set SKILL_DIR=%USERPROFILE%\.bob\skills\track-progress
set TMP_DIR=%TEMP%\dear-desk-diary-update
set ZIP_PATH=%TMP_DIR%\dear-desk-diary-latest.zip

echo.
echo ============================================================
echo    Work Progress Tracker -- Skill Updater
echo ============================================================
echo.

REM ── Check current version ──────────────────────────────────────────────────
set CURRENT=unknown
if exist "%SKILL_DIR%\version.txt" (
  set /p CURRENT=<"%SKILL_DIR%\version.txt"
)
echo   Current version : %CURRENT%

REM ── Create temp dir ────────────────────────────────────────────────────────
if exist "%TMP_DIR%" rmdir /s /q "%TMP_DIR%"
mkdir "%TMP_DIR%"

REM ── Download latest ZIP ────────────────────────────────────────────────────
echo   Downloading latest version...
powershell -Command "Invoke-WebRequest -Uri '%REPO_ZIP%' -OutFile '%ZIP_PATH%'" 2>nul
if not exist "%ZIP_PATH%" (
  echo.
  echo   ERROR: Download failed. Check your network connection and try again.
  pause
  exit /b 1
)

REM ── Extract ────────────────────────────────────────────────────────────────
echo   Extracting...
powershell -Command "Expand-Archive -Path '%ZIP_PATH%' -DestinationPath '%TMP_DIR%' -Force"

REM ── Find extracted folder ──────────────────────────────────────────────────
set EXTRACTED=
for /d %%D in ("%TMP_DIR%\*") do (
  if not "%%~nxD"=="%~nx0" set EXTRACTED=%%D
)

REM ── Check new version ──────────────────────────────────────────────────────
set NEW_VERSION=unknown
if exist "%EXTRACTED%\version.txt" (
  set /p NEW_VERSION=<"%EXTRACTED%\version.txt"
)
echo   Latest version  : %NEW_VERSION%

if "%CURRENT%"=="%NEW_VERSION%" (
  echo.
  echo   You are already on the latest version ^(%CURRENT%^). Nothing to do.
  echo.
  rmdir /s /q "%TMP_DIR%"
  pause
  exit /b 0
)

REM ── Copy skill files (preserve user data) ──────────────────────────────────
echo   Installing update...
if not exist "%SKILL_DIR%" mkdir "%SKILL_DIR%"
xcopy /e /y /i "%EXTRACTED%\*" "%SKILL_DIR%\" >nul

REM ── Patch version in work-tracker.html ──────────────────────────────────────
set HTML=%SKILL_DIR%\work-tracker.html
if exist "%HTML%" (
  powershell -Command "(Get-Content '%HTML%') -replace \"window\.TRACKER_VERSION = '[^']*'\", \"window.TRACKER_VERSION = '%NEW_VERSION%'\" | Set-Content '%HTML%'"
  echo   Patched work-tracker.html -^> TRACKER_VERSION = '%NEW_VERSION%'
)

REM ── Cleanup ────────────────────────────────────────────────────────────────
rmdir /s /q "%TMP_DIR%"

echo.
echo ============================================================
echo    Updated: v%CURRENT% to v%NEW_VERSION%
echo ============================================================
echo.
echo   Your data at %USERPROFILE%\.bob\work-tracker\ is untouched.
echo   Restart IBM Bob to use the new version.
echo.
pause
