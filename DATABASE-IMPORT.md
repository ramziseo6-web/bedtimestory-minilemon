# Setup database MiniLemon (XAMPP)

`minilemon.sql` di folder ini adalah dump database terbaru (acuan utama) dan **tidak memakai `DROP TABLE`**,
sehingga aman: impor otomatis dibatalkan jika database `minilemon` sudah berisi tabel.

1. XAMPP Control Panel → **Start MySQL**.
2. Klik dua kali `IMPORT-DATABASE.bat` (atau phpMyAdmin → buat database `minilemon` utf8mb4_unicode_ci → Import `minilemon.sql`).
3. `backend-api/.env`: `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=minilemon`, `DB_USERNAME=root`, `DB_PASSWORD=` (kosong bila XAMPP tanpa password).
4. Tabel `migrations` di dump sudah lengkap, jadi `php artisan migrate` akan menjawab "Nothing to migrate".

**Jangan** menjalankan `migrate:fresh` / `migrate:refresh` / `db:wipe` pada database ini (menghapus semua data).
`php artisan db:seed` aman (seeder memakai `updateOrCreate`), tetapi tidak lagi menanam video contoh.
Versi dump lama (memakai DROP TABLE) disimpan di `database-arsip/`.

## Tabel baru (Artikel Ilmu & Quiz)
Dump Anda tidak memiliki tabel untuk Artikel Ilmu dan Quiz. Tambahkan 3 tabel kosong (hanya menambah, data lama aman):
- `php artisan migrate` di folder `backend-api`, **atau**
- phpMyAdmin → database `minilemon` → Impor → `database-tambahan/tabel-konten-baru.sql`.

Panduan lengkap: `PANDUAN-WINDOWS-XAMPP.md`.

Kolom tambahan terbaru (tanggal publikasi artikel, gambar soal quiz): `php artisan migrate --force` atau impor `database-tambahan/tambah-kolom-baru.sql` (hanya menambah, aman diulang pada MariaDB/XAMPP).
