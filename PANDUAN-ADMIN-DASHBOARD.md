# Panduan Dashboard Admin MiniLemon

> Panduan langkah demi langkah untuk Windows + XAMPP ada di **PANDUAN-WINDOWS-XAMPP.md**. Dokumen ini adalah referensi ringkas.

Dashboard `/admin` sekarang terhubung ke Laravel API + database MySQL `minilemon`.
Frontend: React + Vite. Backend: Laravel 12. Video: Cloudflare R2 (database hanya menyimpan URL).

## 1. Kebutuhan
XAMPP (MySQL + PHP 8.2 atau lebih baru), Node.js LTS, Composer (folder `backend-api/vendor` sudah disertakan).

## 2. Database MySQL (XAMPP)
Lihat `DATABASE-IMPORT.md`. Ringkas: Start MySQL → jalankan `IMPORT-DATABASE.bat` → pastikan `backend-api/.env` berisi
`DB_DATABASE=minilemon`, `DB_USERNAME=root`, `DB_PASSWORD=`. Data lama dipertahankan; impor tidak menimpa database yang sudah berisi.

## 3. Menjalankan backend Laravel
```powershell
cd backend-api
php artisan config:clear
php artisan serve --host=127.0.0.1 --port=8000
```
Cek: http://127.0.0.1:8000/api/categories harus menampilkan JSON.

## 4. Menjalankan frontend
```powershell
npm install          # sekali saja (node_modules tidak disertakan di ZIP hasil)
npm run dev          # http://localhost:5173
```
`JALANKAN-WEB.bat` menjalankan keduanya sekaligus. Alamat API ada di `.env` (`VITE_API_URL=http://127.0.0.1:8000/api`).
Build produksi: `npm run build`.

## 5. Akun admin
Database sudah berisi `admin@minilemon.test` (role `admin`). Kata sandinya tidak dapat dibaca dari dump (tersimpan sebagai hash).
Jika tidak bisa masuk, atur ulang kapan saja:
```powershell
cd backend-api
php artisan minilemon:admin admin@minilemon.test      # akan diminta kata sandi baru (min. 8 karakter)
```
Perintah yang sama membuat admin baru: `php artisan minilemon:admin email@baru.com --name="Nama"`.
Alternatif: isi `ADMIN_EMAIL`/`ADMIN_PASSWORD` di `.env` lalu `php artisan db:seed --class=AdminSeeder`.
Ganti kata sandi bawaan dari `.env` sebelum dipakai di luar komputer lokal. Login: http://localhost:5173/masuk .

## 6. Fitur dashboard
| Halaman | Fungsi |
|---|---|
| Dashboard | Statistik nyata (pengguna, cerita, episode, video, pendaftaran per bulan, aktivitas terbaru, pemakaian kategori) |
| Cerita & Episode | Tambah/lihat/ubah/hapus cerita, cari & filter (status, kategori), tombol Terbitkan/Draf, kelola episode (naskah, pesan moral, video, thumbnail, tukar urutan) |
| Video Pengetahuan | CRUD video, URL dari R2, uji & putar URL, Terbitkan/Draf |
| Kategori | CRUD kategori (slug otomatis). Kategori yang dipakai tidak bisa dihapus / diubah jenisnya |
| Data Pengguna | Daftar akun (hanya baca) |
| Thumbnail & Media | Ubah/hapus thumbnail cerita, episode, video; unggah gambar ke R2 |
| Status Sistem | Uji koneksi MySQL dan kesiapan R2 |
| Artikel Ilmu | CRUD artikel (judul, kategori, ringkasan, bagian materi, fakta, aktivitas, kata kunci, thumbnail, unggulan), Terbitkan/Draf → tampil di `/ilmu` |
| Quiz | CRUD kategori (planet) + **Kelola soal** (pertanyaan, 4 pilihan, jawaban benar, penjelasan), Terbitkan/Draf → tampil di `/quiz` |
| Tampilan Homepage | Belum ada tabelnya → hanya keterangan (tidak ada form palsu) |

Semua hapus meminta konfirmasi. Pesan sukses/galat tampil sebagai notifikasi; galat validasi tampil di bawah kolom terkait.
Menghapus cerita ikut menghapus episodenya (FK `ON DELETE CASCADE`). File di R2 tidak ikut terhapus.

**Website sepenuhnya mengikuti database.** Tidak ada lagi konten contoh di kode: bila tabelnya kosong, halaman `/ilmu`, `/quiz`, `/video`, `/cerita`, dan bagian terkait di Beranda ikut kosong (dengan pesan "Belum ada …"). Konten contoh lama diarsipkan di `src/_arsip-konten-contoh/`.
Tabel baru `articles`, `quiz_categories`, `quiz_questions` dibuat lewat `php artisan migrate` atau `database-tambahan/tabel-konten-baru.sql` (hanya menambah tabel).
Halaman publik: `/video` memutar video dari tabel `videos` (hanya yang berstatus Terbit),
`/cerita/episode-<ID>` memutar `video_url` episode dan menampilkan naskah + pesan moral.

## 7. Cara menguji
**Otomatis (di komputer Anda, PHP terpasang):**
```powershell
cd backend-api
php artisan test            # memakai SQLite memori, tidak menyentuh database MySQL Anda
```
Berisi tes login, CRUD, endpoint admin, kategori, thumbnail, urutan episode, URL R2, dan tanda tangan R2 (vektor resmi AWS).

**Manual (urut):**
1. Status Sistem → "Terhubung" untuk database.
2. Login admin; salah kata sandi harus menampilkan pesan galat.
3. Kategori: tambah "Uji", ubah nama, coba hapus kategori yang dipakai (harus ditolak), hapus "Uji".
4. Cerita: tambah (draf) → tidak tampil di /cerita; klik Terbitkan → tampil; ubah; hapus (konfirmasi).
5. Episode: dari baris cerita klik ikon film → tambah, ubah, tukar urutan, hapus.
6. Video: tambah dengan URL `.mp4` R2 → "Uji URL" → "Putar" → simpan → Terbitkan → buka /video dan putar.
7. Thumbnail: ubah salah satu → cek di kartu.
8. Coba URL YouTube pada video → harus ditolak (URL harus ke file video).
9. Buka /admin tanpa login → diarahkan ke login. Login sebagai customer → ditolak dari /admin.
10. Hapus token di localStorage / tunggu 12 jam → aksi berikutnya mengembalikan ke login.

## 8. Endpoint API (admin = Bearer token role admin)
Publik (hanya data `published`): `GET /api/categories|stories|stories/{id}/episodes|episodes/{id}|videos`.
Tulis (admin): `POST/PUT/DELETE /api/stories|videos|categories`, `POST /api/stories/{id}/episodes`, `PUT/DELETE /api/episodes/{id}`.
Publik tambahan: `GET /api/articles`, `GET /api/articles/{id}`, `GET /api/quiz` (hanya Terbit).
Dashboard (admin): `GET|POST|PUT|DELETE /api/admin/articles`, `/api/admin/quiz-categories` (+ `/questions`), `/api/admin/quiz-questions/{id}`;
`GET /api/admin/stats|system|users|categories|stories|videos|thumbnails`, `GET /api/admin/stories/{id}/episodes`,
`GET /api/admin/episodes/{id}`, `PATCH /api/admin/stories|videos/{id}/status`, `PUT /api/admin/stories/{id}/episodes/reorder`,
`PATCH /api/admin/thumbnails/{story|episode|video}/{id}`, `POST /api/admin/uploads/presign`.

## 9. Catatan teknis penting
- Kolom asli `video_url` dan `thumbnail` adalah `varchar(255)` (berbeda dari file migration lama yang 500); validasi API kini mengikuti 255.
- `duration` bertipe integer = menit.
- Nomor episode unik per cerita. "Kisah Nabi" memakai nomor 16–25; tukar urutan hanya menukar nomor yang sudah ada.
- Admin tidak dapat mengubah/menghapus pengguna dari dashboard (sengaja, hanya baca).
- `dist/` adalah hasil build lama; jalankan `npm run build` bila ingin memakainya.
