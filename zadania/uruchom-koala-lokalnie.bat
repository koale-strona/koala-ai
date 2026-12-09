@echo off
setlocal
cd /d "%~dp0"
set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
if exist "%PYTHON_EXE%" (
  "%PYTHON_EXE%" "%~dp0koala-local-preview.py"
) else (
  where py >nul 2>nul
  if not errorlevel 1 (
    py -3 "%~dp0koala-local-preview.py"
  ) else (
    python "%~dp0koala-local-preview.py"
  )
)
if errorlevel 1 (
  echo Nie udalo sie uruchomic podgladu. Upewnij sie, ze Python 3 jest zainstalowany.
  pause
)
