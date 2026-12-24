# Arsitektur S3RVOX AI STIE V2.0

Dokumen ini menjadi panduan arsitektur untuk pengembangan bertahap **S3RVOX AI STIE** dari aplikasi chatbot & latihan terpisah menjadi platform pembelajaran, evaluasi akademik, simulasi akuntansi, dan pelatihan karier terpadu.

## 1. Branch & Keamanan Perubahan
- `main`: branch produksi Vercel (`https://akuntansi-chatbot.vercel.app`). **Jangan merge sebelum semua pengujian checkpoint lulus.**
- `backup-sebelum-full-upgrade-2026-12-25`: cadangan permanen sebelum upgrade (`5f3a652`). **Dilarang diedit.**
- `feat/v2-full-upgrade`: branch pengembangan aktif untuk seluruh checkpoint V2.0.

## 2. Prinsip Arsitektur
1. **Ringan & Ramah Android:** Tetap menggunakan Vanilla HTML/CSS/JS tanpa bundler berat agar mudah dikelola dari perangkat mobile maupun GitHub web/app.
2. **Satu Sumber Data (Single Source of Truth):** Pada Checkpoint 4–6, materi, latihan, dan UAS akan membaca katalog bab dan bank soal yang sama melalui `chapterId` unik.
3. **Migrasi Non-Destruktif:** Seluruh kunci `localStorage` lama dipertahankan dan dibaca tanpa menghapus data pengguna yang sudah ada:
   - `akuntansi_ai_progress_v1` (progres materi & kuis dasar)
   - `s3rvox_uas_progress_v2` (progres Learning Center & skor UAS)
   - `s3rvox_simulasi_celebes_v1` (transaksi simulasi kantor)
   - `akuntansi_ai_chat_history` (riwayat chat S3RVOX AI)
   - `akuntansi_ai_theme` (tema terang/gelap)
4. **Mesin Akuntansi Deterministik:** Seluruh perhitungan saldo, Debit/Kredit, HPP, penyusutan, dan laporan keuangan dijalankan oleh kode JavaScript teruji (bukan estimasi teks AI).
5. **Keamanan Backend:** `GEMINI_API_KEY` dan `GEMINI_MODEL` hanya dibaca dari environment variable server (`api/chat.js` di Vercel).

## 3. Struktur Direktori Target (Bertahap)
- `api/chat.js` — Endpoint utama Vercel untuk Google Gemini (mendukung 6 mode tutor, validasi input, rate limit per instance, dan sanitasi error).
- `netlify/functions/chat.js` — Fallback lama khusus domain `netlify.app` (dipertahankan demi kompatibilitas).
- `index.html`, `style.css`, `script.js` — Shell aplikasi, sistem desain Navy/Blue/Purple, navigasi responsif Android, dan manajemen tema.
- `guru-ai.js` — Antarmuka AI Personal Tutor (terhubung ke konteks progres & simulasi lokal).
- `learning-center.js` — Perpustakaan materi lengkap & Pusat Latihan/UAS.
- `simulasi-kantor.js` — Laboratorium praktik akuntansi (Periodik & Perpetual).
- `manifest.json`, `sw.js` — Konfigurasi PWA & strategi caching (tanpa menyimpan respons API).
- `tests/` — Pengujian otomatis Node.js (validasi API, keamanan dasar, dan akurasi akuntansi).

## 4. Peta Environment Variables (Nama Saja)
| Variabel | Lokasi | Fungsi |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Vercel Project Settings | Kunci autentikasi Google Gemini API (wajib di server) |
| `GEMINI_MODEL` | Vercel Project Settings | Nama model Gemini yang digunakan (contoh: model stabil terbaru) |

> **Catatan:** Jangan pernah menuliskan nilai rahasia API key di file frontend, README, atau commit GitHub.

## 5. Urutan Checkpoint
1. **CP1 (Selesai):** Audit total repository & peta dependensi.
2. **CP2 (Aktif):** Branch pengembangan `feat/v2-full-upgrade` & dokumentasi arsitektur.
3. **CP3 (Aktif):** Perbaikan fondasi teknis & keamanan (`.lc-panel`, bottom nav Android, `sw.js`, `manifest.json`, `api/chat.js`, `guru-ai.js` context key, XSS escape, timer/validasi UAS).
4. **CP4:** Ekspansi penuh materi Learning Center (Pengantar, Jasa, Dagang, Periodik, Perpetual, Keuangan & Lanjutan, Perkantoran).
5. **CP5–CP6:** Sistem terpadu Materi → Latihan → UAS + bank soal terverifikasi.
6. **CP7:** AI Personal Tutor 6 mode (Dosen, Tutor, Koreksi, Latihan, Ujian, Karier).
7. **CP8–CP9:** Professional Accounting Lab & Career Training.
8. **CP10–CP11:** Student Account, Database (evaluasi Supabase), Performance Analytics, Certificate Center.
9. **CP12–CP14:** Polish UI/PWA, regression testing akhir, deployment & verifikasi produksi.
