# S3RVOX AI STIE V2.0

Platform pembelajaran, evaluasi akademik, laboratorium praktik akuntansi, pelatihan karier, dan AI Personal Tutor terintegrasi untuk mahasiswa akuntansi dan calon tenaga kerja administrasi keuangan.

- **Website Produksi:** https://akuntansi-chatbot.vercel.app
- **Repository:** https://github.com/muhikram26510002/akuntansi-chatbot
- **Hosting:** Vercel (frontend statis + serverless function `api/chat.js`)

## Fitur Utama V2.0
1. **AI Personal Tutor (`guru-ai.js`, `api/chat.js`)** — 6 mode (`Tutor`, `Dosen`, `Koreksi`, `Latihan`, `Ujian`, `Karier`), membaca ringkasan progres & simulasi lokal, rate limiting per instance, validasi JSON & sanitasi error.
2. **Learning Center Lengkap (`curriculum-data.js`)** — 7 mata kuliah, 35 bab dengan 16 elemen wajib per bab (ID unik, filter mata kuliah, pencarian, kunci latihan tersembunyi, integrasi ke AI mode Dosen).
3. **Bank Soal Terintegrasi & UAS Center (`question-bank-data.js`, `learning-center.js`)** — Mode Latihan (feedback langsung) dan Mode UAS (kunci disembunyikan sampai selesai, timer auto-submit, acak Fisher-Yates, analisis bab lemah).
4. **Professional Accounting Lab (`accounting-engine.js`, `simulasi-kantor.js`)** — 4 perusahaan simulasi (Dagang Periodik, Dagang Perpetual, UMKM Kuliner, Perusahaan Jasa), CRUD transaksi (tambah/edit/hapus dengan konfirmasi), Buku Besar, Neraca Saldo, Laba Rugi, Perubahan Ekuitas, Neraca, Neraca Saldo Setelah Penutupan, Kalkulator HPP/Penyusutan/Cash Opname/Rekonsiliasi Bank, Ekspor Excel (.CSV UTF-8 BOM), dan Cetak/Simpan PDF.
5. **Career Training (`v2-modules.js`)** — 6 studi kasus praktik administrasi keuangan Indonesia (kas kecil, rekonsiliasi bank, BKK, Excel `SUMIF`, arsip digital, pajak dasar UMKM).
6. **Performance Analytics & Certificate Center (`v2-modules.js`)** — Grafik progres nyata per mata kuliah, profil mahasiswa lokal, backup/restore JSON, dan sertifikat internal dengan kode verifikasi (bukan sertifikasi resmi/akreditasi pemerintah).
7. **PWA (`manifest.json`, `sw.js`)** — Network-first untuk HTML, stale-while-revalidate untuk aset statis, tanpa menyimpan respons API.

## Konfigurasi Environment Variables (Vercel)
Atur di *Vercel Project Settings → Environment Variables* (jangan pernah menaruh nilai rahasia di repository):
- `GEMINI_API_KEY` — Kunci API Google Gemini
- `GEMINI_MODEL` — Nama model Gemini yang digunakan

## Menjalankan Pengujian Otomatis
```bash
node tests/test-v2-all.js
```

## Branch & Backup
- `backup-sebelum-full-upgrade-2026-12-25` — Cadangan permanen sebelum upgrade (**jangan diubah**).
- `feat/v2-full-upgrade` — Branch pengembangan aktif V2.0.
- `main` — Branch produksi Vercel (merge hanya setelah verifikasi Vercel Preview lulus).
