@echo off
chcp 65001 >nul
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"

if not exist "%MYSQL%" (
  echo mysql.exe tidak ditemukan di %MYSQL%
  echo Ubah baris "set MYSQL=" di file ini sesuai lokasi XAMPP kamu.
  pause
  exit /b 1
)

echo Pastikan MySQL di XAMPP sudah Start ^(berwarna hijau^).
"%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS minilemon DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
  echo GAGAL membuat database. Cek apakah MySQL sudah menyala dan user root tanpa password.
  pause
  exit /b 1
)

"%MYSQL%" -u root -N -B -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='minilemon';" > "%TEMP%\minilemon-count.txt"
set /p TABLES=<"%TEMP%\minilemon-count.txt"

if not "%TABLES%"=="0" (
  echo.
  echo Database minilemon sudah berisi %TABLES% tabel. Impor DIBATALKAN supaya data tidak tertimpa.
  echo Jika memang ingin mengulang dari awal, hapus database minilemon lewat phpMyAdmin lebih dulu.
  pause
  exit /b 0
)

echo Mengimpor minilemon.sql ...
"%MYSQL%" -u root --default-character-set=utf8mb4 minilemon < "%~dp0minilemon.sql"

if errorlevel 1 (
  echo.
  echo GAGAL. Cek apakah MySQL sudah menyala, lalu coba lagi.
) else (
  echo.
  echo BERHASIL. Database minilemon sudah ada di XAMPP.
  echo Jika belum bisa login admin, jalankan: php artisan minilemon:admin admin@minilemon.test
  echo Lalu buat tabel baru Artikel/Quiz: php artisan migrate  ^(hanya menambah tabel, data lama aman^)
)
pause
