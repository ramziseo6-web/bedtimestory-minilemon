# Bedtime Story + MiniLemon API — Proyek Gabungan

Proyek frontend Bedtime Story dan backend API Laravel MiniLemon sudah diletakkan dalam satu folder proyek. Struktur halaman dan komponen frontend dipertahankan.

- Frontend: React + Vite (`src/`)
- Backend: Laravel API (`backend-api/`)
- API client helper: `src/lib/miniLemonApi.js`
- Panduan menjalankan: `INTEGRASI-BACKEND-API.md`
- Checklist backend/database: `Checklist_Tugas_Backend_Database_MiniLemon.xlsx`

**Penting:** kode API dan endpoint CRUD tersedia, tetapi pengujian otomatis belum dapat dinyatakan lulus karena lingkungan penyusunan tidak memiliki ekstensi PHP `dom`, `mbstring`, dan `xmlwriter`. Jalankan pengujian di komputer pengembang sebelum menyebutnya terverifikasi 100%. Halaman `/cerita` sekarang memuat daftar episode dari API dan hanya menggunakan data lokal sebagai fallback ketika API gagal diakses; jika API sukses tetapi data kosong, halaman menunjukkan kondisi kosong agar sumber data tidak tersamarkan.


Database dan dokumentasi: `DATABASE-IMPORT.md`, `backend-api/docs/ERD-DATA-DICTIONARY.md`, `backend-api/docs/API-TEST-CHECKLIST.md`, serta SQL seed opsional `backend-api/database/data/minilemon-content-seed.sql`. Untuk pengisian yang disarankan gunakan `php artisan migrate --seed`.
