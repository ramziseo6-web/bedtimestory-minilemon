# Panduan Integrasi Database Minilemon dengan XAMPP

## Susunan database yang disertakan

- `minilemon.sql` adalah dump utama untuk tabel akun, kategori cerita/video, cerita, episode, dan tabel Laravel pendukung.
- `database-tambahan/tabel-konten-baru.sql` menambahkan tabel `articles`, `quiz_categories`, dan `quiz_questions`.
- `database-tambahan/tambah-kolom-baru.sql` menambahkan `articles.published_at` dan `quiz_questions.image`, lalu mencatat migration terkait.
- Migration Laravel baru `backend-api/database/migrations/2026_11_26_000001_create_homepage_sections_table.php` membuat tabel pengaturan homepage. Jalankan `php artisan migrate` setelah mengimpor SQL.
- `backend-api/database/data/minilemon-content-seed.sql` adalah seed konten contoh cerita/episode. File ini **opsional** dan tidak perlu dijalankan jika ingin mempertahankan hanya konten yang sudah ada. Jangan mengimpor seed ini untuk menguji kondisi database kosong.
- `database-reference-minilemon.sql` adalah dump referensi yang lebih lama; gunakan `minilemon.sql` sebagai dump utama, jangan impor keduanya berurutan.
- `database-arsip/minilemon-versi-lama-DROP-TABLE.sql` adalah arsip versi lama yang berisi perintah penghapusan tabel. **Jangan diimpor.**

## A. Import database utama

1. Buka XAMPP Control Panel.
2. Jalankan **MySQL**. Apache boleh dijalankan jika ingin membuka phpMyAdmin melalui dashboard XAMPP.
3. Buka `http://localhost/phpmyadmin`.
4. Buat database baru bernama `minilemon` dengan collation `utf8mb4_unicode_ci`.
5. Pilih database `minilemon` → tab **Import** → pilih file `minilemon.sql` → klik **Import**.
6. Pastikan tabel `categories`, `stories`, `episodes`, `videos`, `users`, dan tabel Laravel muncul.

Jika database `minilemon` sudah berisi data penting, jangan import ulang dump utama di atas database tersebut. Lakukan backup terlebih dahulu dan gunakan database kosong untuk instalasi baru.

## B. Tambahkan tabel Artikel dan Quiz

Setelah dump utama berhasil:

1. Pilih database `minilemon` di phpMyAdmin.
2. Buka tab **Import**.
3. Import `database-tambahan/tabel-konten-baru.sql`.
4. Ulangi import untuk `database-tambahan/tambah-kolom-baru.sql`.

Kedua file tambahan tersebut hanya menambah tabel/kolom. Jangan mengimpor file arsip `DROP-TABLE`.

## C. Konfigurasi Laravel

Periksa `backend-api/.env` dan sesuaikan nilai lokal XAMPP jika berbeda:

```env
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minilemon
DB_USERNAME=root
DB_PASSWORD=
FRONTEND_URL=http://localhost:5173
```

Jangan mengganti `APP_KEY` yang sudah ada pada instalasi yang sedang digunakan. Jika file `.env` belum memiliki APP_KEY, jalankan `php artisan key:generate` dari folder `backend-api`.

Kemudian buka terminal di `backend-api` dan jalankan:

```bash
composer install
php artisan optimize:clear
php artisan migrate
```

Perintah `migrate` membuat tabel `homepage_sections` untuk pengaturan tampil/sembunyi bagian homepage. Migration artikel/quiz akan melewati pembuatan tabel yang sudah dibuat melalui SQL tambahan.

## D. Jalankan frontend dan backend

Terminal 1 — backend:

```bash
cd backend-api
php artisan serve
```

Backend: `http://127.0.0.1:8000`

Terminal 2 — frontend (folder root project, sejajar dengan `src` dan `package.json`):

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Pastikan `.env` frontend berisi:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Jika mengubah `.env` frontend, hentikan lalu jalankan ulang Vite.

## E. Buat atau reset akun admin

Dump SQL memiliki akun admin lama, tetapi kata sandi awalnya tidak disediakan sebagai teks. Untuk membuat atau mereset akun admin dengan aman, jalankan dari folder `backend-api`:

```bash
php artisan minilemon:admin admin@minilemon.test
```

Masukkan kata sandi baru saat diminta (minimal 8 karakter). Gunakan email lain jika ingin membuat akun admin baru.

## F. Pemeriksaan setelah instalasi

- Buka `http://127.0.0.1:8000/up` untuk memeriksa backend Laravel.
- Buka `http://127.0.0.1:8000/api/homepage-sections` untuk memeriksa konfigurasi bagian homepage.
- Login admin, buka **Website → Tampilan Homepage**, ubah visibilitas salah satu bagian, simpan, lalu muat ulang homepage publik.
- Cerita ditampilkan dari tabel `stories` dan `episodes` yang terkait; Ilmu Pengetahuan dari `articles` berstatus `published`; Video dari `videos` berstatus `published` dan memiliki URL video.
- Jika tidak ada artikel atau video yang dipublikasikan, bagian terkait memang tidak muncul. Jangan menjalankan seed contoh hanya untuk mengisi tampilan kecuali memang menghendaki konten contoh.

## Catatan lingkungan

Konfigurasi XAMPP, MySQL, dan browser berada di komputer pengguna. Import database dan pengujian koneksi ke MySQL lokal perlu dilakukan pada laptop yang menjalankan XAMPP; proses di lingkungan pengeditan ini tidak dapat menyalakan XAMPP pada komputer tersebut.
