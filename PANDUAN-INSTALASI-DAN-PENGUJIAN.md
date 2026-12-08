# Bedtime Story + MiniLemon — Frontend, Backend API, Database

Paket gabungan dari website Bedtime Story, backend Laravel API, checklist tugas, daftar 25 judul episode, dan SQL referensi.

## Struktur
- `src/`, `public/`, `package.json`: frontend React/Vite asli dengan desain halaman tetap dipertahankan.
- `backend-api/`: Laravel API (login admin/Sanctum, stories, episodes, categories, videos, migrations dan seeders).
- `database-reference-minilemon.sql`: snapshot SQL yang diberikan. Ini file referensi/opsional; jangan impor ke database yang sudah berisi tabel tanpa memeriksa isinya.
- `Checklist_Tugas_Backend_Database_MiniLemon.xlsx`: checklist awal untuk diperbarui berdasarkan pengujian nyata.

## A. Jalankan frontend
Dari folder root proyek:
```powershell
npm install
npm run dev
```
Buka `http://localhost:5173`.
Buat file `.env` di root (atau salin `.env.example`) dan isi:
```env
VITE_API_URL=http://127.0.0.1:8000/api
```
Jika mengubah `.env` frontend, restart Vite.

## B. Siapkan backend Laravel
Buka terminal kedua:
```powershell
cd backend-api
composer install
Copy-Item .env.example .env
```
Jika `.env` sudah ada, jangan timpa; edit yang ada. Isi konfigurasi MySQL/MariaDB XAMPP:
```env
APP_NAME="MiniLemon Bedtime Story API"
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minilemon
DB_USERNAME=root
DB_PASSWORD=
FRONTEND_URL=http://localhost:5173
ADMIN_NAME="Admin MiniLemon"
ADMIN_EMAIL=admin@minilemon.test
ADMIN_PASSWORD=GANTI_DENGAN_PASSWORD_KUAT_MINIMAL_8_KARAKTER
```
Buat database `minilemon` melalui phpMyAdmin jika belum ada. Kemudian jalankan:
```powershell
php artisan key:generate
php artisan config:clear
php artisan migrate --seed
php artisan serve --port=8000
```
**Peringatan:** jika database `minilemon` sudah dipakai proyek sebelumnya, backup dahulu sebelum melakukan perubahan skema. Jangan menjalankan `migrate:fresh` karena akan menghapus semua tabel dan data.

## C. Memasukkan 25 episode
Seeder `StorySeeder` membaca `backend-api/database/data/episodes.json` dan menggunakan `updateOrCreate`, sehingga dapat dijalankan ulang tanpa menggandakan pasangan cerita/nomor episode:
```powershell
php artisan db:seed --class=CategorySeeder
php artisan db:seed --class=StorySeeder
```
Untuk membuat akun admin, set `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang kuat di `.env`, lalu jalankan:
```powershell
php artisan db:seed --class=AdminSeeder
```
Password disimpan melalui model User dengan hashing. Jangan commit `.env` atau membagikan password.

## D. Uji endpoint
Dengan server Laravel berjalan, buka:
- `http://127.0.0.1:8000/api/stories`
- `http://127.0.0.1:8000/api/categories`
- `http://127.0.0.1:8000/api/videos`

Endpoint episode membutuhkan ID cerita yang muncul pada respons `/api/stories`, contoh `/api/stories/1/episodes`. Respons JSON yang berhasil membuktikan endpoint tersebut merespons, bukan berarti seluruh CRUD sudah lulus pengujian.

Endpoint tulis (POST/PUT/DELETE) dan `/api/me`, `/api/logout` memerlukan token Sanctum hasil login `/api/login`. Lakukan pengujian melalui Postman/Thunder Client dengan header `Authorization: Bearer <token>`.

## Catatan status
Paket menggabungkan kode frontend dan backend serta data seed 25 episode. Status 100% hanya boleh dicentang setelah menjalankan migration/seeder di komputer target dan menguji login, proteksi endpoint, CRUD cerita/episode/video, validasi, relasi dan tampilan frontend yang mengambil data dari API. Endpoint publik cerita saat ini hanya mengembalikan cerita berstatus `published`; endpoint episode mengikuti cerita yang `published`.
