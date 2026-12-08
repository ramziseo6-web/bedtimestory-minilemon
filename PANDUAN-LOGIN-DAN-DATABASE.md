# Menjalankan web Bedtime Story / Minilemon (login admin, customer, Google)

## Pertama kali (urut)
1. XAMPP Control Panel: klik **Start** pada **MySQL** sampai hijau.
2. Klik dua kali **IMPORT-DATABASE.bat** (membuat database `minilemon` beserta data cerita, video, dan akun admin).
3. Klik dua kali **JALANKAN-WEB.bat**. Dua jendela hitam terbuka (backend dan frontend), lalu browser membuka http://localhost:5173/

Jangan menutup kedua jendela hitam selama web dipakai.

## Cara login
Buka http://localhost:5173/masuk
- **Admin:** `admin@minilemon.test` / `adminKuat123` -> masuk ke /admin
- **Customer:** klik **Buat akun** (nama, email, kata sandi min. 8 karakter) -> langsung masuk ke beranda
- **Google:** klik **Masuk dengan Google**. Email harus terdaftar sebagai Test user di Google Cloud (project minilemon).

## Catatan
- Impor database sekarang aman: dibatalkan otomatis bila database sudah berisi tabel (data tidak tertimpa).
- Kalau MySQL mati sendiri: tutup XAMPP, ganti nama `C:\xampp\mysql\data` menjadi `data_old`, salin folder `C:\xampp\mysql\backup` menjadi `data`, lalu salin folder `minilemon` dan file `ibdata1` dari `data_old` ke `data`. Start MySQL lagi, lalu ulangi langkah 2.
- Buka web hanya lewat `localhost:5173` atau `127.0.0.1:5173`.
