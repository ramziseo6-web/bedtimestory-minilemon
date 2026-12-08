@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "PHP=php"
where php >nul 2>nul || set "PHP=C:\xampp\php\php.exe"

if not exist node_modules (
  echo Memasang paket frontend ^(npm install^) ...
  call npm install
)

echo Menyalakan backend di http://127.0.0.1:8000 ... ^(migrate hanya MENAMBAH tabel baru; data lama aman^)
start "Backend Laravel" cmd /k "cd /d %~dp0backend-api && %PHP% artisan config:clear && %PHP% artisan migrate --force & %PHP% artisan serve --port=8000"

echo Menyalakan frontend di http://localhost:5173 ...
start "Frontend Vite" cmd /k "cd /d %~dp0 && npm run dev"

timeout /t 6 >nul
start http://localhost:5173/
