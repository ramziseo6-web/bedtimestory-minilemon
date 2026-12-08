# Panduan Windows + XAMPP (langkah demi langkah)

Ikuti urut dari Langkah 0. Jangan lompat. Setiap langkah punya **"Cek hasil"**; jika hasilnya tidak sesuai, buka bagian *Masalah umum* di paling bawah.

> **Status jujur:** kode frontend sudah di-bundle dan di-render-uji di lingkungan pengembangan saya, dan klien API diuji terhadap server tiruan.
> **Backend Laravel + MySQL belum pernah dijalankan** oleh saya (tidak ada PHP/MySQL di sana), dan unggahan ke Cloudflare R2 belum diuji dengan kredensial asli.
> Karena itu, **jangan anggap 100% berfungsi sebelum Anda menyelesaikan Langkah 9 (checklist)**. Jika ada yang gagal, catat pesan galatnya dan kirim ke saya.

---

## Langkah 0 — Prasyarat (sekali saja)
| Perangkat lunak | Syarat | Cek di PowerShell / CMD |
|---|---|---|
| XAMPP | PHP **8.2 atau lebih baru** | `C:\xampp\php\php.exe -v` |
| Node.js LTS | versi 20 atau lebih baru | `node -v` dan `npm -v` |

Composer **tidak perlu** (folder `backend-api\vendor` sudah ada di ZIP). Jika PHP XAMPP Anda di bawah 8.2, pasang XAMPP versi terbaru (jangan menimpa folder `htdocs`/`mysql\data` lama tanpa backup).

## Langkah 1 — Ekstrak ZIP
Ekstrak `BedtimeStory-MiniLemon-final.zip` ke folder **tanpa spasi**, mis. `C:\projects\BedtimeStory-MiniLemon`.
Cek hasil: di dalamnya ada `backend-api`, `src`, `minilemon.sql`, `JALANKAN-WEB.bat`.

## Langkah 2 — Aktifkan MySQL dan Apache di XAMPP
1. Buka **XAMPP Control Panel** (klik kanan → *Run as administrator* bila perlu).
2. Klik **Start** pada **MySQL** (wajib).
3. Klik **Start** pada **Apache** (dipakai untuk **phpMyAdmin**; Laravel dan React tidak memakai Apache, keduanya berjalan sendiri di Langkah 5–6).

Cek hasil: tulisan **MySQL** dan **Apache** berlatar hijau dengan nomor port (MySQL 3306, Apache 80/443).
Jika Apache gagal karena port 80 terpakai (Skype/IIS/dll.), itu tidak menghalangi aplikasi; Anda hanya tidak bisa membuka phpMyAdmin sampai portnya diperbaiki (*Config → Service and Port Settings*).

## Langkah 3 — Siapkan database `minilemon`
**Cara A (disarankan):** klik dua kali **`IMPORT-DATABASE.bat`**.
- Skrip membuat database `minilemon` jika belum ada, lalu mengimpor `minilemon.sql`.
- Jika database sudah berisi tabel, skrip **berhenti sendiri** dan tidak menimpa apa pun (aman untuk data pengguna).
- Jika XAMPP tidak di `C:\xampp`, edit baris `set "MYSQL=..."` di dalam file `.bat`.

**Cara B (phpMyAdmin):** buka http://localhost/phpmyadmin → **Baru/New** → nama `minilemon`, collation `utf8mb4_unicode_ci` → **Buat** → pilih database itu → tab **Impor** → pilih `minilemon.sql` → **Kirim**.

Cek hasil di phpMyAdmin → `minilemon` berisi tabel: `users`, `categories`, `stories`, `episodes`, `videos`, `personal_access_tokens`, `migrations`, dst. Tabel `users` berisi akun lama Anda (termasuk `admin@minilemon.test`).

> **Jangan pernah** menjalankan `php artisan migrate:fresh`, `migrate:refresh`, atau `db:wipe`: perintah itu menghapus seluruh data.

## Langkah 3b — Buat tabel baru untuk Artikel Ilmu dan Quiz (sekali saja)
Database `minilemon` Anda belum punya tabel untuk **Artikel Ilmu** dan **Quiz**, sehingga halaman `/ilmu` dan `/quiz` di website tidak punya sumber data. Langkah ini **hanya MENAMBAH 3 tabel baru** (`articles`, `quiz_categories`, `quiz_questions`); tabel dan data lama **tidak disentuh**.

Pilih salah satu:
- **Otomatis:** setelah Langkah 4 selesai, jalankan di CMD backend: `C:\xampp\php\php.exe artisan migrate` (atau cukup pakai `JALANKAN-WEB.bat`, yang menjalankannya sendiri).
- **Manual (phpMyAdmin):** pilih database `minilemon` → tab **Impor** → pilih `database-tambahan\tabel-konten-baru.sql` → **Kirim**.

Cek hasil di phpMyAdmin: muncul tabel `articles`, `quiz_categories`, `quiz_questions`. Tabel itu **kosong**, dan itu memang yang diinginkan: website menampilkan isi database, jadi `/ilmu` dan `/quiz` kosong sampai Anda menambah konten lewat dashboard.

> **Pembaruan terbaru: dua kolom baru.** Versi ini menambah kolom `articles.published_at` (tanggal publikasi artikel) dan `quiz_questions.image` (gambar soal quiz).
> Jalankan `C:\xampp\php\php.exe artisan migrate --force` di folder `backend-api` **sekali** (hanya menambah kolom; data lama aman).
> Alternatif phpMyAdmin: impor `database-tambahan/tambah-kolom-baru.sql`. Cek di admin → **Status Sistem** → baris *Kolom tanggal publikasi & gambar soal* harus **Sudah dibuat**.
> Jika lupa, aplikasi tetap berjalan (tanpa tanggal publikasi dan gambar soal) dan Status Sistem akan memberi peringatan.

## Langkah 4 — Periksa pengaturan `.env`
Buka `backend-api\.env` dengan Notepad. Pastikan:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minilemon
DB_USERNAME=root
DB_PASSWORD=
FRONTEND_URL=http://localhost:5173
```
(`DB_PASSWORD` dikosongkan untuk XAMPP bawaan. Jika Anda mengatur password root MySQL, isi di sini.)
Buka juga `.env` di folder utama: `VITE_API_URL=http://127.0.0.1:8000/api`.

## Langkah 5 — Jalankan backend Laravel
Buka **CMD** (bukan PowerShell, agar tidak terhalang kebijakan skrip):
```bat
cd /d C:\projects\BedtimeStory-MiniLemon\backend-api
C:\xampp\php\php.exe artisan config:clear
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000
```
Biarkan jendela ini terbuka (jangan ditutup).

Cek hasil: tulisan `Server running on [http://127.0.0.1:8000]`, lalu buka http://127.0.0.1:8000/api/categories di browser → tampil JSON berisi kategori dari database.
Cek juga http://127.0.0.1:8000/up → halaman sehat (hijau).

## Langkah 6 — Jalankan React / Vite
Buka **CMD kedua**:
```bat
cd /d C:\projects\BedtimeStory-MiniLemon
npm install
npm run dev
```
`npm install` hanya perlu pertama kali (butuh internet, beberapa menit). Biarkan jendela terbuka.

Cek hasil: tulisan `Local: http://localhost:5173/`. Buka alamat itu → beranda MiniLemon tampil.
(Pintasan: `JALANKAN-WEB.bat` melakukan Langkah 5 dan 6 sekaligus.)

## Langkah 7 — Login dashboard admin
1. Buka http://localhost:5173/masuk (atau `/admin/login`).
2. Email: `admin@minilemon.test`. Kata sandi: **yang pernah Anda atur**. (Di `.env` lama tertulis `ADMIN_PASSWORD`; itu dipakai seeder, tetapi saya tidak dapat memastikan sama dengan hash di database Anda.)
3. **Lupa / tidak cocok?** Atur ulang lewat CMD ketiga:
   ```bat
   cd /d C:\projects\BedtimeStory-MiniLemon\backend-api
   C:\xampp\php\php.exe artisan minilemon:admin admin@minilemon.test
   ```
   Ketik kata sandi baru (minimal 8 karakter). Perintah ini hanya mengubah akun itu, tidak menyentuh data lain.
4. Setelah login Anda diarahkan ke http://localhost:5173/admin.

Cek hasil: sidebar dengan label **TERHUBUNG KE DATABASE**; kartu statistik berisi angka (bukan 0 semua jika data ada).
Di **Status Sistem**, baris *Tabel Artikel & Quiz* harus **Sudah dibuat** (jika **Belum dibuat**, kerjakan Langkah 3b).

## Langkah 8 — Mengatur Cloudflare R2 (untuk video)
> Boleh dilewati sementara: Anda tetap bisa menempel URL video R2 secara manual (Cara 2 di bawah). Pengaturan ini hanya diperlukan untuk tombol **Unggah ke R2**.

1. Daftar/masuk https://dash.cloudflare.com → menu **R2 Object Storage** (perlu kartu pembayaran untuk mengaktifkan R2; ada kuota gratis).
2. **Create bucket** → nama mis. `minilemon-media`.
3. Buka bucket → **Settings** → **Public access / R2.dev subdomain** → **Allow Access** → salin alamat `https://pub-xxxxxxxx.r2.dev`.
4. Bucket → **Settings → CORS policy → Add** → tempel:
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
5. Di halaman utama R2 → **Manage API tokens** → **Create API token** → izin **Object Read & Write**, batasi ke bucket Anda → **Create**. Salin **Access Key ID** dan **Secret Access Key** (hanya tampil sekali). Catat juga **Account ID** (kanan halaman R2).
6. Isi `backend-api\.env`:
   ```
   R2_ACCOUNT_ID=isi_account_id
   R2_ACCESS_KEY_ID=isi_access_key
   R2_SECRET_ACCESS_KEY=isi_secret_key
   R2_BUCKET=minilemon-media
   R2_PUBLIC_URL=https://pub-xxxxxxxx.r2.dev
   ```
   Simpan, lalu di CMD backend: tekan `Ctrl+C`, jalankan ulang `C:\xampp\php\php.exe artisan config:clear` dan `... artisan serve --host=127.0.0.1 --port=8000`.
7. Dashboard → **Status Sistem** → klik **Uji ulang**.

Cek hasil: kartu *Cloudflare R2* menampilkan **Siap dipakai**.
Jangan membagikan atau meng-commit `.env`; jangan menempel Secret Key di chat/screenshot.

**Dua cara memasukkan video:**
- *Cara 1 (otomatis):* di form Video/Episode klik **Unggah ke R2** → pilih MP4 (H.264/AAC) → tunggu progress 100% → URL terisi → **Simpan**.
- *Cara 2 (manual):* unggah file lewat dashboard Cloudflare → salin URL publik (`https://pub-xxxx.r2.dev/nama.mp4`) → tempel di kolom **URL video** → **Simpan**.

## Langkah 9 — Uji setiap tombol dan fitur (checklist)
Beri tanda ✔ pada yang berhasil. **Catat pesan galat persis bila ada yang gagal.**
Gunakan data uji (awali judul dengan "UJI") agar mudah dihapus.

**A. Dasar**
- [ ] Status Sistem: Database **Terhubung**, nama `minilemon`. Tombol **Uji ulang** bekerja.
- [ ] Salah kata sandi saat login → muncul pesan galat, tidak masuk.
- [ ] Buka http://localhost:5173/admin tanpa login → diarahkan ke login.
- [ ] Tombol **Keluar** (logout) → kembali ke login; menekan Back tidak membuka dashboard.
- [ ] Kolom "Cari halaman…" di atas: ketik "video" lalu Enter → pindah ke halaman Video.
- [ ] Ikon lonceng → daftar aktivitas terbaru muncul.

**B. Dashboard**
- [ ] Kartu Total Pengguna / Cerita / Episode / Video sesuai isi database (bandingkan dengan phpMyAdmin).
- [ ] Grafik pendaftaran dan "Pemakaian kategori" tampil. Klik kartu → pindah ke halamannya.

**C. Kategori**
- [ ] **Tambah kategori** "UJI Kategori" jenis Video (slug terisi otomatis) → muncul di tabel + notifikasi hijau.
- [ ] Tambah lagi nama yang sama → galat "Slug sudah dipakai".
- [ ] **Edit** (ubah nama) → tersimpan. **Lihat detail** (ikon mata) → tampil.
- [ ] Cari "UJI" → hanya yang cocok. Filter **Jenis** → berfungsi.
- [ ] Coba **Hapus** kategori yang dipakai cerita → dialog konfirmasi → **ditolak** dengan pesan "masih dipakai".
- [ ] Hapus "UJI Kategori" → dialog konfirmasi → hilang dari tabel dan phpMyAdmin.

**D. Cerita**
- [ ] **Tambah cerita** (semua kolom wajib terisi, status **Draf**) → muncul di tabel.
- [ ] Kosongkan Judul lalu Simpan → pesan "wajib diisi".
- [ ] Buka http://localhost:5173/cerita → cerita Draf **tidak** tampil.
- [ ] Klik ikon centang (**Terbitkan**) → status **Terbit** → muncul di /cerita setelah refresh. Klik lagi → kembali **Draf**.
- [ ] **Edit** judul → tersimpan. Cari judul, filter **status** dan **kategori** → berfungsi. Klik header kolom untuk mengurutkan.
- [ ] **Hapus** cerita UJI → konfirmasi → hilang (episodenya ikut terhapus).
- [ ] **Jangan** menghapus 2 cerita asli Anda.

**E. Episode** (pada cerita UJI)
- [ ] Ikon film (**Kelola episode**) → **Tambah episode** (nomor terisi otomatis; isi judul, naskah, pesan moral) → muncul.
- [ ] Tambah episode dengan nomor yang sama → galat "Nomor episode sudah dipakai".
- [ ] **Edit** episode → naskah lama terisi di form → ubah → tersimpan.
- [ ] Panah naik/turun → nomor kedua episode bertukar. Kolom cari episode → memfilter.
- [ ] Isi URL video episode (lihat F), simpan, buka http://localhost:5173/cerita → klik kartu episode tersebut (alamatnya `/cerita/episode-<ID>`) → video **bisa diputar** + naskah + pesan moral tampil. (Cerita harus berstatus **Terbit**.)
- [ ] **Hapus** episode → konfirmasi → hilang.

**F. Video & Cloudflare R2**
- [ ] **Tambah video**: judul, kategori, URL video `.mp4` R2 → klik **Uji URL** → "Video dapat dimuat · durasi …" dan kolom Durasi terisi otomatis → klik **Putar** → pemutar mini jalan.
- [ ] Isi URL YouTube → Simpan → **ditolak** ("harus mengarah langsung ke file video").
- [ ] (Jika R2 sudah dikonfigurasi) **Unggah ke R2** memilih MP4 kecil → progress → URL terisi → Simpan. Cek di dashboard Cloudflare bahwa file ada di bucket, dan di phpMyAdmin kolom `video_url` hanya berisi teks URL.
- [ ] Status **Draf** → /video tidak menampilkannya. **Terbitkan** → muncul di http://localhost:5173/video → klik kartu → video **terputar**.
- [ ] Beranda (/) bagian "Video Pengetahuan" menampilkan video dari database bila ada yang terbit.
- [ ] **Edit**, **cari**, filter, urut, **hapus** (konfirmasi) → berfungsi.

**G. Thumbnail & Media**
- [ ] Tab **Cerita / Episode / Video** menampilkan kartu. Klik kartu atau ikon gambar → **Ubah thumbnail** → tempel URL gambar → Simpan → pratinjau berubah.
- [ ] **Hanya yang belum punya thumbnail** menyaring data. **Hapus thumbnail** → kembali kosong.
- [ ] (R2 siap) **Unggah ke R2** gambar JPG/PNG → URL terisi.

**G2. Artikel Ilmu → website**
- [ ] Sebelum menambah apa pun: buka http://localhost:5173/ilmu → tampil **"Belum ada materi"** (tidak ada artikel contoh).
- [ ] Admin → **Artikel Ilmu** → **Tambah artikel**: isi judul, kategori, ringkasan; **Tambah bagian** 2 kali (judul + isi); kata kunci `a, b`; status **Draf** → Simpan.
- [ ] Coba Simpan dengan bagian yang judulnya kosong → pesan galat muncul di bawah "Bagian materi".
- [ ] /ilmu masih kosong (Draf tidak tampil). Klik ikon centang (**Terbitkan**) → muat ulang /ilmu → kartu artikel muncul; klik kartu → bagian materi, "Tahukah kamu?", kata kunci tampil.
- [ ] Centang **materi unggulan** → muncul di blok unggulan /ilmu. **Edit**, **cari**, filter kategori/status, **Hapus** (konfirmasi) → artikel hilang dari /ilmu.

**G3. Quiz → website**
- [ ] /quiz sebelum ada data → **"Belum ada quiz"**.
- [ ] Admin → **Quiz** → **Tambah kategori quiz** (mis. nama lengkap "Antariksa & Planet", singkat "Tata Surya", status **Terbit**). Kategori **tanpa soal** belum tampil di /quiz.
- [ ] Ikon tanda tanya (**Kelola soal**) → **Tambah soal**: pertanyaan, 4 pilihan, jawaban benar, penjelasan → Simpan (ulangi 2–3 soal). Coba 4 pilihan tidak lengkap → galat.
- [ ] Muat ulang /quiz → peta planet muncul; buka planetnya → soal tampil, jawab → penjelasan muncul, bintang di akhir. **Misi Campuran** memakai soal yang sama.
- [ ] Ubah status ke **Draf** → planet hilang dari /quiz. **Hapus** kategori → soalnya ikut terhapus.

**G4. Konten lain → website** (semua dari database; tidak ada data contoh)
- [ ] /cerita menampilkan episode dari cerita yang berstatus **Terbit** (dari data asli Anda). Ubah satu cerita jadi **Draf** → episodenya hilang dari /cerita dan carousel Beranda.
- [ ] /video dan bagian video di Beranda: kosong sampai Anda menerbitkan video (lihat F).

**H. Pengguna & lain-lain**
- [ ] **Data Pengguna**: daftar akun, cari nama/email, filter Admin/Customer. (Hanya baca; tidak ada tombol hapus, disengaja.)
- [ ] **Tampilan Homepage**: tampil keterangan "Belum tersedia di database" (pengaturan tampilan beranda memang belum punya tabel).
- [ ] Tampilan di HP: buka http://IP-laptop-Anda:5173 (sambil `npm run dev -- --host`) atau perkecil jendela browser: sidebar dan tabel dapat digulir.

**I. Tes otomatis backend (opsional, disarankan)**
```bat
cd /d C:\projects\BedtimeStory-MiniLemon\backend-api
C:\xampp\php\php.exe artisan test
```
Harus berakhir `Tests: … passed`. Tes memakai SQLite dalam memori, **tidak menyentuh** database MySQL Anda. Jika ada yang `FAILED`, kirim keluarannya ke saya.
(Jika muncul "could not find driver" untuk sqlite, buka `C:\xampp\php\php.ini`, hapus tanda `;` pada `extension=pdo_sqlite` dan `extension=sqlite3`, lalu jalankan ulang.)

## Langkah 9b — Uji sinkronisasi Cerita, Artikel Ilmu, dan Quiz (admin ↔ website)
Aturan untuk semuanya: **hanya status Terbit yang tampil di website**; Draf tidak tampil. Menu admin hanya punya dua status (Terbit dan Draf); status "Arsip" belum ada.
Halaman `/cerita`, `/ilmu`, `/quiz`, dan `/video` menyegarkan datanya sendiri saat tab dibuka lagi dan tiap 60 detik (atau tekan F5).

**Cerita & Episode** (`/cerita`)
- [ ] Admin → Cerita & Episode → **Tambah cerita** (isi semua kolom wajib, status **Draf**) → buka `/cerita`: belum tampil.
- [ ] Klik ikon centang (**Terbitkan**) → `/cerita` menampilkan kartu ceritanya **walau belum punya episode**. Klik kartu → halaman cerita terbuka dengan keterangan "Episode … akan segera hadir".
- [ ] Ikon film → **Tambah episode** (judul, naskah, pesan moral; URL video opsional) → halaman cerita menampilkan daftar episode; klik episode → naskah, video, pesan moral tampil, dan ada tautan "Lihat semua episode cerita ini".
- [ ] Isi **Thumbnail** cerita atau episode → kartu di `/cerita` memakai gambar itu.
- [ ] Buat **kategori cerita baru** (Admin → Kategori, jenis Cerita) lalu pakai untuk cerita yang Terbit → muncul sebagai tombol filter baru di `/cerita`.
- [ ] Edit judul → berubah di website. **Jadikan draf** → cerita dan episodenya hilang dari `/cerita`. **Hapus** → hilang.

**Artikel Ilmu** (`/ilmu`)
- [ ] Admin → Artikel Ilmu → **Tambah artikel** (judul, kategori, ringkasan, isi/bagian, thumbnail) → Draf: tidak tampil.
- [ ] **Terbitkan** → muncul di `/ilmu` dengan thumbnail dari database. Klik **Pelajari** → judul, kategori, isi lengkap, dan **"Dipublikasikan <tanggal>"** tampil.
- [ ] Edit, jadikan draf, hapus → website mengikuti.

**Quiz** (`/quiz`)
- [ ] Admin → Quiz → **Tambah kategori quiz** (status Terbit) → **belum** tampil di `/quiz` karena belum punya soal (memang disembunyikan).
- [ ] Ikon tanda tanya (**Kelola soal**) → **Tambah soal**: pertanyaan, 4 pilihan, jawaban benar, penjelasan, dan **Gambar soal** (opsional) → kategori muncul di peta `/quiz`.
- [ ] Mainkan: pilih jawaban **benar** → "Hore, jawabanmu benar!" + penjelasan; pilih jawaban **salah** → "Belum tepat. Jawaban yang benar: …". Selesai → skor dan bintang sesuai jumlah jawaban benar. Urutan pilihan diacak, tetapi penilaian memakai jawaban benar dari database.
- [ ] Jadikan draf atau hapus kategori → hilang dari `/quiz`.

## Langkah 10 — Build produksi (opsional)
```bat
cd /d C:\projects\BedtimeStory-MiniLemon
npm run build
```
Hasil di folder `dist`. Folder `dist` di ZIP ini sengaja tidak disertakan (versi lama sudah usang).

---

## Masalah umum
| Gejala | Penyebab / solusi |
|---|---|
| `php` tidak dikenali | Pakai path penuh `C:\xampp\php\php.exe` seperti di panduan |
| `SQLSTATE[HY000] [2002]` / connection refused | MySQL XAMPP belum Start, atau port bukan 3306 (cek `DB_PORT`) |
| `Unknown database 'minilemon'` | Langkah 3 belum dijalankan |
| /ilmu atau /quiz menampilkan "Tabel database belum dibuat" (503) | Langkah 3b belum dikerjakan (`php artisan migrate` atau impor `database-tambahan\tabel-konten-baru.sql`) |
| `Access denied for user 'root'` | `DB_PASSWORD` di `.env` tidak sama dengan password root MySQL Anda |
| `Class ... not found` / `vendor/autoload.php` hilang | Folder `backend-api\vendor` terhapus; jalankan `composer install` di `backend-api` |
| Dashboard: "Tidak dapat terhubung ke server" | Backend (Langkah 5) belum jalan atau `VITE_API_URL` salah; setelah mengubah `.env` frontend, restart `npm run dev` |
| Di browser: error **CORS** | Buka frontend lewat `http://localhost:5173` (atau `127.0.0.1:5173`); cek `FRONTEND_URL`; jalankan `artisan config:clear` lalu restart `artisan serve` |
| Login admin: "Email atau kata sandi salah" | Atur ulang kata sandi (Langkah 7 butir 3) |
| Login berhasil tapi dilempar keluar / 403 | Akun bukan role `admin` → jalankan perintah `minilemon:admin` untuk akun itu |
| `npm install` gagal / lambat | Periksa internet; coba `npm cache clean --force` lalu ulangi |
| "Unggah ke R2" nonaktif | R2 belum dikonfigurasi atau `config:clear` belum dijalankan (cek Status Sistem) |
| Unggah gagal "CORS" | CORS bucket (Langkah 8 butir 4) belum ditambahkan atau origin tidak cocok |
| Unggah gagal HTTP 403 | API token tanpa izin Write, Account ID/Bucket salah, atau jam Windows meleset jauh (sinkronkan waktu) |
| Video tidak terputar | Public access bucket belum aktif; URL bukan file langsung; kodek bukan H.264/AAC |
| Halaman /video menampilkan daftar bawaan | Belum ada video **Terbit** di database, atau API tidak terjangkau |
