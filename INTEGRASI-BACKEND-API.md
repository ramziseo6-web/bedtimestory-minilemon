# Bedtime Story + MiniLemon Laravel API

Frontend React/Vite dan backend Laravel disatukan dalam satu folder ZIP, tetapi tetap dipisah per folder supaya dependensi Node dan PHP tidak bercampur.

## Struktur
- `src/` — frontend Bedtime Story yang sudah ada.
- `backend-api/` — backend API Laravel MiniLemon.
- `src/lib/miniLemonApi.js` — helper pemanggilan endpoint API.
- `.env.example` — contoh URL API frontend.
- `backend-api/docs/` — kontrak endpoint, struktur database, dan catatan pengujian.

## Menjalankan frontend
1. Install Node.js LTS dan PHP sesuai kebutuhan Laravel.
2. Dari folder utama jalankan `npm install`.
3. Salin `.env.example` menjadi `.env` lalu sesuaikan `VITE_API_URL` bila perlu.
4. Jalankan `npm run dev` (biasanya `http://localhost:5173`).

## Menjalankan backend API
Buka terminal kedua, lalu:
1. `cd backend-api`
2. Salin `.env.example` menjadi `.env`.
3. Isi `APP_KEY` dengan menjalankan `php artisan key:generate`.
4. Atur akun admin di `.env`:
   - `ADMIN_NAME=Admin MiniLemon`
   - `ADMIN_EMAIL=admin@minilemon.test` (ganti untuk lingkungan sendiri)
   - `ADMIN_PASSWORD=` isi password lokal yang kuat, minimal 8 karakter.
5. Pastikan `DB_CONNECTION=sqlite`, lalu buat file database kosong `database/database.sqlite` jika belum ada.
6. Jalankan `php artisan migrate --seed`.
7. Jalankan `php artisan serve --host=127.0.0.1 --port=8000`.
8. Cek `http://127.0.0.1:8000/api/stories` atau `http://127.0.0.1:8000/api/categories`.

Untuk menjalankan tes otomatis dari folder `backend-api`: `php artisan test`. Tes belum boleh dianggap lulus sebelum perintah ini benar-benar dijalankan di mesin dengan dependensi Composer terpasang.

## Pemanggilan API dari React
Import helper:
```js
import { miniLemonApi } from './lib/miniLemonApi';

const result = await miniLemonApi.getStories({ per_page: 12 });
console.log(result.data);
```
Helper juga menyediakan kategori, detail cerita, episode, video, login/logout, dan CRUD admin. Untuk operasi admin, kirim token hasil `miniLemonApi.login(email, password)` ke fungsi yang membutuhkan argumen token.

## Admin dashboard (terhubung ke database)
- Buka `/admin` setelah login memakai akun role `admin`. Token diverifikasi lewat `GET /api/me`.
- Semua halaman (Dashboard, Cerita & Episode, Video, Kategori, Pengguna, Thumbnail & Media, Status Sistem) memakai Laravel API dan database MySQL. Tidak ada data dummy / localStorage untuk data konten.
- Artikel, Quiz, dan Tampilan Homepage belum punya tabel di database, sehingga menampilkan keterangan (bukan form palsu). Prototipe lamanya diarsipkan di `src/admin/_arsip-prototype`.
- Video disimpan di Cloudflare R2; database hanya menyimpan URL. Lihat `PANDUAN-CLOUDFLARE-R2.md`.
- Panduan lengkap menjalankan dan menguji: `PANDUAN-ADMIN-DASHBOARD.md`.

## Catatan integrasi
- Frontend yang ada dipertahankan; komponen dan halaman tidak dihapus atau ditulis ulang.
- Helper API disiapkan, tetapi halaman frontend masih memakai data lokal pada beberapa bagian. Penggantian data lokal harus dilakukan per halaman setelah tim menyepakati pemetaan `episode` sebagai kartu, isi cerita/pesan moral, dan field `value` per episode.
- CORS backend memakai `FRONTEND_URL` (default `http://localhost:5173`). Jika frontend berjalan pada origin berbeda, sesuaikan nilai itu pada `backend-api/.env`.
- Jangan commit file `.env`, kredensial admin, database SQLite lokal, `vendor/`, atau `node_modules/`.

## Sinkronisasi 25 episode dan halaman /cerita

Daftar 25 episode tersimpan pada `backend-api/database/data/episodes.json`. Seeder `StorySeeder` membuat dua seri (Cerita Moral dan Kisah Nabi) serta memasukkan/memperbarui seluruh episode menggunakan `updateOrCreate`, sehingga aman dijalankan ulang tanpa menggandakan episode.

Dari folder `backend-api`, jalankan:

```powershell
php artisan db:seed --class=StorySeeder
```

Halaman frontend `/cerita` mengambil seri melalui `GET /api/stories?per_page=50`, kemudian mengambil episode masing-masing seri melalui `GET /api/stories/{id}/episodes`. Desain kartu yang ada tetap digunakan. Klik kartu episode membuka halaman detail yang memuat data episode dari `GET /api/episodes/{id}`.

Jika API tidak dapat diakses, halaman menampilkan pemberitahuan dan menggunakan data lokal sementara. Untuk pengujian integrasi, pastikan Laravel tetap berjalan pada port 8000 dan Vite pada port 5173.
