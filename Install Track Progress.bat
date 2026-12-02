@echo off
setlocal

rem Double-click this file in File Explorer to install the skill for the current Windows user.
set "SCRIPT_DIR=%~dp0"
set "INSTALL_DIR=%USERPROFILE%\.bob\skills\track-progress"

 echo.
echo Installing Work Progress Tracker for IBM Bob...
echo.

if not exist "%SCRIPT_DIR%SKILL.md" (
  echo ERROR: Installation files are incomplete. Keep this file in the downloaded Track-Progress-Skill folder.
  echo.
  pause
  exit /b 1
)

if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

rem Copy skill files one by one — avoids robocopy being blocked on some systems
rem Individual copy failures are reported but do not abort the install.
set "COPY_ERRORS=0"
for %%F in ("%SCRIPT_DIR%*") do (
  echo %%~nxF | findstr /i /r "\.git \.DS_Store \.pptx$ Install.Track.Progress \.bob dashboard\.html node_modules package-lock\.json package\.json build-pptx\.js RECORDING-SCRIPT" >nul
  if errorlevel 1 (
    copy /y "%%F" "%INSTALL_DIR%\%%~nxF" >nul 2>nul
    if errorlevel 1 (
      echo   WARNING: Could not copy %%~nxF
      set /a COPY_ERRORS+=1
    )
  )
)
rem Copy assets folder recursively
if exist "%SCRIPT_DIR%assets" xcopy /e /i /y "%SCRIPT_DIR%assets" "%INSTALL_DIR%\assets\" >nul 2>nul

rem Verify SKILL.md landed — if not, the skill will fail to activate.
if not exist "%INSTALL_DIR%\SKILL.md" (
  echo.
  echo ERROR: SKILL.md was not copied to %INSTALL_DIR%
  echo This may be caused by Windows Defender or file permissions.
  echo Try right-clicking the .bat file and choosing "Run as administrator".
  echo.
  pause
  exit /b 1
)

rem Install /track-progress slash command — self-contained, embeds SKILL.md content.
rem This makes /track-progress work even if the skill directory is not found by Bob.
set "COMMANDS_DIR=%USERPROFILE%\.bob\commands"
if not exist "%COMMANDS_DIR%" mkdir "%COMMANDS_DIR%"

rem Write command file header
(
  echo ---
  echo description: Work Progress Tracker -- track work goals, log tasks, generate dashboard
  echo ---
  echo.
) > "%COMMANDS_DIR%\track-progress.md"

rem Append SKILL.md body (skip the YAML front-matter: first two "---" lines and content between them)
setlocal enabledelayedexpansion
set "FM_COUNT=0"
for /f "usebackq delims=" %%L in ("%INSTALL_DIR%\SKILL.md") do (
  set "LINE=%%L"
  if "!LINE!"=="---" (
    set /a FM_COUNT+=1
  ) else (
    if !FM_COUNT! geq 2 (
      echo !LINE!>> "%COMMANDS_DIR%\track-progress.md"
    )
  )
)
endlocal

rem Read version
set "VER=?"
if exist "%INSTALL_DIR%\version.txt" set /p VER=<"%INSTALL_DIR%\version.txt"

echo.
echo Work Progress Tracker v%VER% installed successfully!
echo.
if %COPY_ERRORS% gtr 0 (
  echo WARNING: %COPY_ERRORS% file(s) could not be copied -- the skill may be partially installed.
  echo.
)
echo +----------------------------------------------------------+
echo ^|  NOW: Open IBM Bob and type:                            ^|
echo ^|                                                         ^|
echo ^|  track my work                                          ^|
echo ^|                                                         ^|
echo ^|  (or type /track-progress if using the slash command)   ^|
echo ^|                                                         ^|
echo ^|  Bob will guide you through everything from there.      ^|
echo +----------------------------------------------------------+
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo WARNING: Node.js was not found on your system.
  echo   Ask your IT team to install Node.js before using this skill.
  echo.
)

pause
