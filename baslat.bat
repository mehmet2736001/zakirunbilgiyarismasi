@echo off
cd /d "%~dp0"
title ZAKIRUN.COM - KUR'AN VE HAFIZLIK MERKEZI 2026
cls

echo =====================================================================
echo    ZAKIRUN.COM - KUR'AN OGRENME VE YARISMA PLATFORMU
echo =====================================================================
echo  Konum: %~dp0
echo  Port: 8000
echo.
echo  Moduller:
echo   - Ana Lobi ve 20 Hafiz Bot Arenasi
echo   - Kur'an Ogrenme Portali, Tecvid ve Dinleme
echo   - Google ile Hizli Giris ve Supabase Hesap Merkezi
echo   - Okunan Kelimeyi Bul ve Sure Ezberleme (Kolay/Zor)
echo   - Ayet Tamamlama, Ayet Bloklari ve Kelime Oyunu
echo   - 11 Basamakli Bilgi Yarismasi Merdiveni
echo   - Hifz Karnesi, Turnuvalar ve Hata Takip Merkezi
echo =====================================================================
echo.

rem Port 8000 onceden aciksa temizle
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>nul

set "PY_EXE="

if exist "C:\Users\xd\AppData\Local\Programs\Python\Python311\python.exe" (
    set "PY_EXE=C:\Users\xd\AppData\Local\Programs\Python\Python311\python.exe"
) else if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
    set "PY_EXE=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
) else if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set "PY_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
) else (
    where python >nul 2>nul
    if %errorlevel% equ 0 (
        set "PY_EXE=python"
    ) else (
        where py >nul 2>nul
        if %errorlevel% equ 0 (
            set "PY_EXE=py"
        )
    )
)

if "%PY_EXE%"=="" (
    echo [HATA] Python bulunamadi!
    echo Bilgisayar sifirlandiktan sonra https://www.python.org adresinden Python 3.11+ kurunuz.
    echo.
    pause
    exit /b 1
)

rem Gerekli kutuphaneler (fastapi, uvicorn) kurulu mu kontrol et; degilse otomatik kur
"%PY_EXE%" -c "import fastapi, uvicorn" >nul 2>nul
if %errorlevel% neq 0 (
    echo [KURULUM] Reset sonrasi gerekli Python kutuphaneleri kuruluyor...
    "%PY_EXE%" -m pip install -r requirements.txt
)

echo [1/2] Tarayici aciliyor: http://127.0.0.1:8000/
start http://127.0.0.1:8000/

echo [2/2] Zakirun Sunucusu baslatiliyor...
echo (Sunucunun acik kalmasi icin bu pencereyi kapatmayin)
echo.

"%PY_EXE%" server.py 8000

echo.
echo Sunucu kapandi.
pause
