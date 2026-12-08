# Konfigurasi Cloudflare R2

Alur: **video diunggah ke R2 → URL publiknya disimpan di kolom `video_url` → website memutar dari URL itu.**
File video tidak melewati server Laravel dan tidak disimpan di database. Kredensial hanya di `backend-api/.env`.

## A. Siapkan di Cloudflare
1. Dashboard Cloudflare → **R2** → **Create bucket** (mis. `minilemon-media`).
2. Bucket → **Settings → Public access**: aktifkan **R2.dev subdomain** (atau sambungkan domain kustom). Salin alamat publik, mis. `https://pub-xxxx.r2.dev`.
3. R2 → **Manage API Tokens → Create API token**, izin **Object Read & Write** untuk bucket tersebut. Catat *Access Key ID* dan *Secret Access Key* (hanya tampil sekali).
4. Catat **Account ID** (halaman ringkasan R2).
5. Bucket → **Settings → CORS policy** (wajib untuk unggah dari dashboard):
```json
[
  {
    "AllowedOrigins": ["http://localhost:5173", "http://127.0.0.1:5173"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```
Untuk domain produksi, tambahkan origin-nya.

## B. Isi `backend-api/.env`
```
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=minilemon-media
R2_PUBLIC_URL=https://pub-xxxx.r2.dev
```
Opsional: `R2_ENDPOINT`, `R2_ALLOWED_HOSTS`, `R2_MAX_VIDEO_MB` (default 1024), `R2_MAX_IMAGE_MB` (5), `R2_PRESIGN_TTL` (900 detik).
Lalu: `php artisan config:clear`, dan cek **Admin → Status Sistem** (R2 harus "Siap dipakai"). Jangan commit `.env`.

## C. Dua cara memasukkan video
1. **Dari dashboard:** form Video/Episode → **Unggah ke R2** → pilih MP4/WebM → URL terisi otomatis → Simpan.
2. **Manual:** unggah file lewat dashboard Cloudflare, salin URL publiknya, tempel pada kolom URL video. (Tidak butuh kredensial di server.)

Aturan URL video: harus `http(s)` dan langsung ke file `.mp4/.webm/.m4v`. Jika `R2_PUBLIC_URL` terisi, host URL harus sama dengan host tersebut
(atau salah satu `R2_ALLOWED_HOSTS`). Gunakan MP4 H.264 + AAC agar terputar di semua browser.

## D. Masalah umum
| Gejala | Penyebab |
|---|---|
| Tombol "Unggah ke R2" nonaktif | R2 belum dikonfigurasi di `.env` (lihat Status Sistem) |
| "Unggah gagal … CORS" | CORS bucket belum mengizinkan origin dashboard |
| "Unggah ditolak (HTTP 403)" | API token tanpa izin Write, bucket/Account ID salah, atau jam komputer meleset jauh |
| Video tidak terputar | Public access bucket belum aktif, atau URL salah/kodek tidak didukung browser |

## E. Video tidak tampil di website? (cek berurutan)
1. **Status harus Terbit.** Video berstatus *Draf* sengaja disembunyikan dari website. Di Dashboard Admin → Video Pengetahuan, klik ikon centang pada baris video sampai badge berubah menjadi **Terbit**.
2. Halaman `/video` memuat ulang data otomatis saat tab dibuka kembali dan tiap 60 detik; atau tekan F5.
3. **Buka URL video langsung di tab baru.** Jika tidak terputar di sana, masalahnya di penyimpanan (bucket belum publik, URL salah, kodek bukan H.264/AAC), bukan di aplikasi.
4. URL dari **Cloudinary** (`res.cloudinary.com`) tetap diterima, termasuk setelah `R2_PUBLIC_URL` diisi. Host lain di luar R2 dan Cloudinary perlu ditambahkan ke `R2_ALLOWED_HOSTS` bila pembatasan host aktif.
5. Kategori video harus berjenis **Video** (bukan kategori Cerita).
