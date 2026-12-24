/* ============================================================================
   AKUNTANSI AI v2.0 Final – Sekolah Tinggi Ilmu Ekonomi (STIE MAKASSAR)
   Mahasiswa / Pengembang: Muh Ikram (NIM: 26510002)
   Arsitektur: Single Source of Truth, Double-Entry Bookkeeping, Offline-First
   ============================================================================ */
'use strict';

const STORAGE_KEY = 'akuntansi_ai_v2';

// ===== 1. DATA STATIS: MATERI 1-10, COA STANDAR (25), KUIS (12), CHECKLIST =====
const DAFTAR_MATERI = [
  { id: 'm1', judul: 'Modul 1: Pengertian & Tujuan Akuntansi', isi: 'Akuntansi adalah proses mencatat, mengelompokkan, merangkum, dan melaporkan transaksi keuangan agar pemilik usaha mengambil keputusan dari angka nyata, bukan kira-kira.', contoh: 'Contoh: Rini Bakehouse tahu pasti modal awal, biaya bahan, sisa kas, dan laba bersih bulan ini.' },
  { id: 'm2', judul: 'Modul 2: Aset, Liabilitas, dan Ekuitas', isi: 'Aset adalah harta yang dikuasai usaha (kas, piutang, perlengkapan, peralatan). Liabilitas adalah utang atau kewajiban ke pihak lain. Ekuitas adalah hak pemilik atas aset setelah dikurangi utang.', contoh: 'Contoh: Beli etalase Rp3.000.000 dengan kas Rp1.000.000 dan utang Rp2.000.000 → Aset naik bersih Rp2.000.000 dan Liabilitas naik Rp2.000.000.' },
  { id: 'm3', judul: 'Modul 3: Pendapatan, Beban, dan Prive', isi: 'Pendapatan menambah ekuitas dari penjualan barang/jasa. Beban mengurangi ekuitas karena biaya memperoleh pendapatan. Prive adalah pengambilan kas/aset oleh pemilik untuk kebutuhan pribadi.', contoh: 'Contoh: Terima jasa Rp3.000.000 menambah Kas dan Pendapatan Jasa. Bayar listrik Rp300.000 mengurangi Kas dan menambah Beban Listrik.' },
  { id: 'm4', judul: 'Modul 4: Persamaan Dasar Akuntansi', isi: 'Rumus wajib yang selalu seimbang adalah Aset = Liabilitas + Ekuitas. Setiap kali sisi kiri berubah, sisi kanan atau sesama pos aset wajib berubah sebesar nominal yang setara.', contoh: 'Contoh: Setoran modal tunai Rp15.000.000 → Kas +Rp15.000.000 dan Modal Pemilik +Rp15.000.000.' },
  { id: 'm5', judul: 'Modul 5: Aturan Debit dan Kredit', isi: 'Aset, Beban, dan Prive bersaldo normal Debit. Liabilitas, Ekuitas, Pendapatan, dan Akumulasi Penyusutan bersaldo normal Kredit. Total Debit wajib sama dengan Total Kredit pada setiap jurnal.', contoh: 'Contoh: Beli perlengkapan tunai Rp2.000.000 → Debit Perlengkapan (1103) Rp2.000.000, Kredit Kas (1101) Rp2.000.000.' },
  { id: 'm6', judul: 'Modul 6: Analisis & Bukti Transaksi', isi: 'Di dunia kerja, transaksi hanya dicatat bila ada bukti sah (nota, kuitansi, faktur, mutasi bank). Rencana membeli atau penawaran harga belum boleh dijurnal.', contoh: 'Contoh: Baru menanyakan harga oven tidak dijurnal. Begitu membayar DP atau menerima faktur barang datang, barulah dicatat.' },
  { id: 'm7', judul: 'Modul 7: Jurnal Umum, Majemuk & Buku Besar', isi: 'Jurnal Umum mencatat transaksi urut tanggal. Jurnal Majemuk dipakai bila melibatkan lebih dari dua akun. Setiap baris diposting ke Buku Besar untuk mengetahui saldo berjalan tiap akun.', contoh: 'Contoh: Semua mutasi akun Kas (1101) berkumpul di Buku Besar Kas sehingga saldo kas langsung terverifikasi.' },
  { id: 'm8', judul: 'Modul 8: Neraca Saldo (Trial Balance)', isi: 'Neraca Saldo mengumpulkan saldo akhir semua akun dari Buku Besar. Total kolom Debit dan Kredit wajib seimbang sebagai pemeriksaan awal sebelum menyusun laporan.', contoh: 'Contoh: Jika Neraca Saldo tidak seimbang, cek apakah ada jurnal yang salah nominal atau terlewat.' },
  { id: 'm9', judul: 'Modul 9: Jurnal Penyesuaian & Neraca Lajur', isi: 'Akhir bulan selalu ada akun yang perlu disesuaikan: pemakaian perlengkapan, sewa yang sudah dijalani, penyusutan peralatan, dan beban yang masih harus dibayar. Neraca Lajur 10 kolom merangkum semuanya.', contoh: 'Contoh: Perlengkapan awal Rp600.000, sisa fisik Rp250.000 → AJP Beban Perlengkapan Rp350.000.' },
  { id: 'm10', judul: 'Modul 10: Laporan Keuangan & Jurnal Penutup', isi: 'Urutan wajib laporan keuangan: Laba Rugi → Perubahan Modal → Posisi Keuangan (Neraca) → Arus Kas. Terakhir, Jurnal Penutup mengenolkan Pendapatan, Beban, dan Prive ke Modal.', contoh: 'Contoh: Laba Bersih masuk ke Perubahan Modal, lalu Modal Akhir masuk ke Neraca. Saldo Kas Arus Kas wajib sama persis dengan Kas di Neraca.' }
];

const DEFAULT_COA = [
  { kode: '1101', nama: 'Kas', kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: true },
  { kode: '1102', nama: 'Piutang Usaha', kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: false },
  { kode: '1103', nama: 'Perlengkapan', kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: false },
  { kode: '1104', nama: 'Sewa Dibayar di Muka', kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: false },
  { kode: '1105', nama: 'Iklan Dibayar di Muka', kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: false },
  { kode: '1201', nama: 'Peralatan', kelompok: 'Aset', sub: 'Tetap', normal: 'Debit', inti: false },
  { kode: '1202', nama: 'Akumulasi Penyusutan Peralatan', kelompok: 'Aset', sub: 'TetapKontra', normal: 'Kredit', inti: false },
  { kode: '2101', nama: 'Utang Usaha', kelompok: 'Liabilitas', sub: 'JangkaPendek', normal: 'Kredit', inti: false },
  { kode: '2102', nama: 'Utang Gaji', kelompok: 'Liabilitas', sub: 'JangkaPendek', normal: 'Kredit', inti: false },
  { kode: '2103', nama: 'Pendapatan Diterima di Muka', kelompok: 'Liabilitas', sub: 'JangkaPendek', normal: 'Kredit', inti: false },
  { kode: '2201', nama: 'Utang Bank', kelompok: 'Liabilitas', sub: 'JangkaPanjang', normal: 'Kredit', inti: false },
  { kode: '3101', nama: 'Modal Pemilik', kelompok: 'Ekuitas', sub: 'Modal', normal: 'Kredit', inti: true },
  { kode: '3102', nama: 'Prive', kelompok: 'Ekuitas', sub: 'Prive', normal: 'Debit', inti: true },
  { kode: '3103', nama: 'Ikhtisar Laba Rugi', kelompok: 'Ekuitas', sub: 'Penutup', normal: 'Kredit', inti: true },
  { kode: '4101', nama: 'Pendapatan Penjualan', kelompok: 'Pendapatan', sub: 'Usaha', normal: 'Kredit', inti: false },
  { kode: '4102', nama: 'Pendapatan Jasa', kelompok: 'Pendapatan', sub: 'Usaha', normal: 'Kredit', inti: false },
  { kode: '4103', nama: 'Pendapatan Lain-lain', kelompok: 'Pendapatan', sub: 'Usaha', normal: 'Kredit', inti: false },
  { kode: '5101', nama: 'Beban Bahan Baku', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5102', nama: 'Beban Listrik & Air', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5103', nama: 'Beban Operasional', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5104', nama: 'Beban Perlengkapan', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5105', nama: 'Beban Sewa', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5106', nama: 'Beban Gaji', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5107', nama: 'Beban Penyusutan Peralatan', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false },
  { kode: '5108', nama: 'Beban Lain-lain', kelompok: 'Beban', sub: 'Usaha', normal: 'Debit', inti: false }
];

const BANK_SOAL = [
  { id: 'q1', level: 'Dasar', modul: 'm4', q: 'Rumus Persamaan Dasar Akuntansi yang benar adalah…', opsi: ['Aset = Liabilitas − Ekuitas', 'Aset = Liabilitas + Ekuitas', 'Ekuitas = Aset + Liabilitas', 'Pendapatan = Aset − Beban'], jawab: 1, bahas: 'Sumber daya usaha (Aset) selalu dibiayai dari pinjaman pihak luar (Liabilitas) dan setoran/hak pemilik (Ekuitas), sehingga Aset = Liabilitas + Ekuitas.' },
  { id: 'q2', level: 'Dasar', modul: 'm6', q: 'Manakah yang BELUM boleh dicatat sebagai jurnal transaksi?', opsi: ['Membayar listrik Rp300.000 tunai', 'Menanyakan daftar harga oven ke toko', 'Menerima uang muka pesanan Rp500.000', 'Membeli perlengkapan secara kredit'], jawab: 1, bahas: 'Menanyakan harga belum menimbulkan perubahan aset, liabilitas, maupun ekuitas dan belum memiliki bukti transaksi.' },
  { id: 'q3', level: 'Dasar', modul: 'm2', q: 'Akun "Akumulasi Penyusutan Peralatan" termasuk kelompok Aset, namun saldo normalnya berada di sisi…', opsi: ['Debit', 'Kredit', 'Tidak bersaldo', 'Tergantung laba'], jawab: 1, bahas: 'Akumulasi Penyusutan adalah akun kontra-aset yang mengurangi nilai buku Peralatan, sehingga saldo normalnya Kredit.' },
  { id: 'q4', level: 'Dasar', modul: 'm3', q: 'Pengambilan kas usaha oleh pemilik untuk keperluan pribadi (Prive) akan berdampak…', opsi: ['Menambah Beban dan Kas', 'Mengurangi Aset (Kas) dan mengurangi Ekuitas', 'Menambah Utang Usaha', 'Tidak memengaruhi Ekuitas'], jawab: 1, bahas: 'Prive bukan beban operasional, tetapi penarikan hak pemilik sehingga langsung mengurangi Kas dan Modal Akhir.' },
  { id: 'q5', level: 'Jurnal', modul: 'm5', q: 'Pemilik menyetorkan modal Rp15.000.000 secara tunai. Jurnal yang benar adalah…', opsi: ['D: Modal Pemilik | K: Kas', 'D: Kas | K: Pendapatan Jasa', 'D: Kas | K: Modal Pemilik', 'D: Prive | K: Kas'], jawab: 2, bahas: 'Kas (Aset) bertambah di Debit Rp15.000.000, dan Modal Pemilik (Ekuitas) bertambah di Kredit Rp15.000.000.' },
  { id: 'q6', level: 'Jurnal', modul: 'm5', q: 'Usaha membeli perlengkapan tunai Rp2.000.000. Pengaruh terhadap Total Aset adalah…', opsi: ['Bertambah Rp2.000.000', 'Berkurang Rp2.000.000', 'Tetap (Perlengkapan naik, Kas turun)', 'Ekuitas berkurang Rp2.000.000'], jawab: 2, bahas: 'Kedua akun sama-sama Aset: Perlengkapan (+Rp2.000.000) dan Kas (−Rp2.000.000), jadi Total Aset tetap.' },
  { id: 'q7', level: 'Jurnal', modul: 'm5', q: 'Menerima pendapatan jasa Rp3.000.000 secara tunai. Jurnal yang benar adalah…', opsi: ['D: Pendapatan Jasa | K: Kas', 'D: Kas | K: Pendapatan Jasa', 'D: Piutang Usaha | K: Modal Pemilik', 'D: Kas | K: Utang Usaha'], jawab: 1, bahas: 'Kas bertambah di Debit Rp3.000.000 dan Pendapatan Jasa bertambah di Kredit Rp3.000.000.' },
  { id: 'q8', level: 'Jurnal', modul: 'm7', q: 'Membeli etalase Rp3.000.000 dengan kas Rp1.000.000 dan sisanya kredit. Berapa Utang Usaha yang dicatat?', opsi: ['Rp1.000.000 di Debit', 'Rp2.000.000 di Kredit', 'Rp3.000.000 di Kredit', 'Rp2.000.000 di Debit'], jawab: 1, bahas: 'Jurnal majemuknya: D Peralatan Rp3.000.000 | K Kas Rp1.000.000 | K Utang Usaha Rp2.000.000.' },
  { id: 'q9', level: 'Penyesuaian', modul: 'm9', q: 'Perlengkapan tercatat Rp600.000. Akhir bulan tersisa Rp250.000. Nominal AJP Beban Perlengkapan adalah…', opsi: ['Rp600.000', 'Rp250.000', 'Rp350.000', 'Rp850.000'], jawab: 2, bahas: 'Yang menjadi beban adalah nilai yang TERPAKAI: Rp600.000 − Rp250.000 = Rp350.000.' },
  { id: 'q10', level: 'Penyesuaian', modul: 'm9', q: 'Gaji karyawan Rp400.000 sudah menjadi hak mereka tapi belum dibayar akhir bulan. Jurnal penyesuaiannya…', opsi: ['D: Beban Gaji | K: Kas', 'D: Beban Gaji | K: Utang Gaji', 'D: Utang Gaji | K: Kas', 'D: Kas | K: Beban Gaji'], jawab: 1, bahas: 'Beban tetap diakui saat terjadi (accrual) di Debit dan karena belum dibayar dicatat sebagai Utang Gaji di Kredit.' },
  { id: 'q11', level: 'Laporan', modul: 'm10', q: 'Pendapatan Rp3.000.000, Beban Sewa Rp1.000.000, Beban Listrik Rp300.000. Laba Bersihnya adalah…', opsi: ['Rp4.300.000', 'Rp2.000.000', 'Rp1.700.000', 'Rp1.300.000'], jawab: 2, bahas: 'Laba Bersih = Pendapatan − Total Beban = Rp3.000.000 − (Rp1.000.000 + Rp300.000) = Rp1.700.000.' },
  { id: 'q12', level: 'Laporan', modul: 'm10', q: 'Akun berikut yang TIDAK ditutup (tidak dinolkan) pada Jurnal Penutup adalah…', opsi: ['Pendapatan Jasa', 'Beban Listrik & Air', 'Prive', 'Kas dan Peralatan'], jawab: 3, bahas: 'Kas dan Peralatan adalah akun riil (Posisi Keuangan/Neraca), sehingga saldonya terbawa ke periode berikutnya.' }
];

const CHECKLIST_KERJA = [
  { id: 'c1', teks: 'Bisa membedakan bukti transaksi sah vs rencana/penawaran.' },
  { id: 'c2', teks: 'Hafal saldo normal Aset, Liabilitas, Ekuitas, Pendapatan, Beban, Prive & Akum. Penyusutan.' },
  { id: 'c3', teks: 'Mampu membuat Jurnal Umum sederhana & majemuk dengan Debit = Kredit.' },
  { id: 'c4', teks: 'Bisa memeriksa Buku Besar dan mencocokkan saldo Kas fisik.' },
  { id: 'c5', teks: 'Paham Jurnal Penyesuaian (perlengkapan, sewa, penyusutan, gaji terutang).' },
  { id: 'c6', teks: 'Mampu membaca Neraca Lajur 10 kolom dan menemukan selisih.' },
  { id: 'c7', teks: 'Mampu menyusun 4 Laporan Keuangan berurutan & memastikan Neraca seimbang.' },
  { id: 'c8', teks: 'Rutin melakukan backup JSON/CSV dan mengunci periode tutup buku.' }
];

// ===== 2. HELPER TANGGAL LOKAL (WITA-SAFE), FORMAT & KEAMANAN =====
function tanggalLokalSekarang() {
  const d = new Date();
  const thn = d.getFullYear();
  const bln = String(d.getMonth() + 1).padStart(2, '0');
  const hri = String(d.getDate()).padStart(2, '0');
  return thn + '-' + bln + '-' + hri;
}

function ambilPeriodeDariTanggal(tgl) {
  return String(tgl || '').slice(0, 7);
}

function namaBulanIndo(periode) {
  if (!periode || periode === 'SEMUA') return 'Semua Periode';
  const parts = periode.split('-');
  if (parts.length !== 2) return periode;
  const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const idx = parseInt(parts[1], 10) - 1;
  return (bulan[idx] || parts[1]) + ' ' + parts[0];
}

function escapeHtml(teks) {
  return String(teks == null ? '' : teks)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRupiah(angka) {
  const n = Math.round(Number(angka) || 0);
  const tanda = n < 0 ? '-' : '';
  return tanda + 'Rp' + Math.abs(n).toLocaleString('id-ID');
}

function sanitizeCsvCell(val) {
  let s = String(val == null ? '' : val);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function buatId(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function parseIntegerPositif(val) {
  const str = String(val == null ? '' : val).trim();
  if (!str) return null;
  if (!/^\d+$/.test(str)) return null;
  const n = Number(str);
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return n;
}

function parseIntegerBolehNegatif(val) {
  const str = String(val == null ? '' : val).trim();
  if (!str) return 0;
  if (!/^-?\d+$/.test(str)) return null;
  const n = Number(str);
  if (!Number.isSafeInteger(n)) return null;
  return n;
}

// ===== 3. STATE & MIGRASI DATA AMAN =====
function buatStateAwal() {
  return {
    version: 2,
    businessName: 'Rini Bakehouse',
    activePeriod: 'SEMUA',
    customPeriods: [],
    lockedPeriods: [],
    coa: DEFAULT_COA.map(function (a) { return Object.assign({}, a); }),
    entries: [], // { id, ref, sumber: 'JU'|'AJP', tgl, ket, arus: 'auto'|'operasi'|'investasi'|'pendanaan', lines: [{kode, debit, kredit}] }
    simulator: [], // { id, ket, aset, liabilitas, ekuitas }
    materiSelesai: [],
    quizAnswers: {}, // { qId: chosenIndex }
    checklistDone: [],
    lastSavedAt: null,
    lastBackupAt: null,
    seqJU: 1,
    seqAJP: 1
  };
}

let state = buatStateAwal();
let uiState = {
  inputMode: 'simple',
  editingEntryId: null,
  editingCoaKode: null,
  isSaving: false,
  compoundDraft: [
    { kode: '1101', debit: '', kredit: '' },
    { kode: '3101', debit: '', kredit: '' }
  ]
};

function normalisasiEntryLama(raw, sumber, seq) {
  const nom = Math.round(Number(raw.nominal) || 0);
  if (!raw.tgl || !raw.ket || !raw.debit || !raw.kredit || nom <= 0 || raw.debit === raw.kredit) return null;
  const prefix = sumber === 'AJP' ? 'AJP' : 'JU';
  return {
    id: buatId(prefix.toLowerCase()),
    ref: prefix + '-' + String(seq).padStart(3, '0'),
    sumber: sumber,
    tgl: String(raw.tgl).slice(0, 10),
    ket: String(raw.ket).trim(),
    arus: 'auto',
    lines: [
      { kode: String(raw.debit), debit: nom, kredit: 0 },
      { kode: String(raw.kredit), debit: 0, kredit: nom }
    ]
  };
}

function muatState() {
  const warnEl = document.getElementById('storage-warning');
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object') {
        state = Object.assign(buatStateAwal(), parsed);
        if (!Array.isArray(state.coa) || state.coa.length === 0) {
          state.coa = DEFAULT_COA.map(function (a) { return Object.assign({}, a); });
        }
        // Pastikan akun inti baru tersedia
        DEFAULT_COA.forEach(function (def) {
          if (!state.coa.some(function (c) { return c.kode === def.kode; })) {
            state.coa.push(Object.assign({}, def));
          }
        });
        state.coa.sort(function (a, b) { return a.kode.localeCompare(b.kode); });
        if (!Array.isArray(state.entries)) state.entries = [];
        if (!Array.isArray(state.simulator)) state.simulator = [];
        if (!Array.isArray(state.materiSelesai)) state.materiSelesai = [];
        if (!Array.isArray(state.lockedPeriods)) state.lockedPeriods = [];
        if (!Array.isArray(state.customPeriods)) state.customPeriods = [];
        if (!Array.isArray(state.checklistDone)) state.checklistDone = [];
        if (!state.quizAnswers || typeof state.quizAnswers !== 'object') state.quizAnswers = {};
        return;
      }
    }

    // Migrasi otomatis dari versi lama (Tahap 4) tanpa menghapus data lama
    const oldJU = JSON.parse(localStorage.getItem('daftarJurnal') || '[]');
    const oldAJP = JSON.parse(localStorage.getItem('daftarPenyesuaian') || '[]');
    const oldTrx = JSON.parse(localStorage.getItem('daftarTransaksi') || '[]');
    const oldMateri = JSON.parse(localStorage.getItem('materiSelesai') || '[]');

    if (oldJU.length || oldAJP.length || oldTrx.length || oldMateri.length) {
      oldJU.forEach(function (item) {
        const e = normalisasiEntryLama(item, 'JU', state.seqJU++);
        if (e) state.entries.push(e);
      });
      oldAJP.forEach(function (item) {
        const e = normalisasiEntryLama(item, 'AJP', state.seqAJP++);
        if (e) state.entries.push(e);
      });
      oldTrx.forEach(function (t) {
        if (t && t.ket) {
          state.simulator.push({
            id: buatId('sim'),
            ket: String(t.ket),
            aset: Number(t.aset) || 0,
            liabilitas: Number(t.liabilitas) || 0,
            ekuitas: Number(t.ekuitas) || 0
          });
        }
      });
      if (Array.isArray(oldMateri)) state.materiSelesai = oldMateri.slice();
      simpanState('Data dari versi sebelumnya berhasil dimigrasikan.');
    }
  } catch (err) {
    if (warnEl) {
      warnEl.style.display = 'flex';
      warnEl.textContent = 'Peringatan penyimpanan: Gagal membaca memori browser. Pastikan penyimpanan HP tidak penuh dan rutin backup teks JSON.';
    }
  }
}

function simpanState(pesanOpsional) {
  const warnEl = document.getElementById('storage-warning');
  try {
    state.lastSavedAt = new Date().toISOString();
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
    if (warnEl) warnEl.style.display = 'none';
    updateInfoSimpan();
    if (pesanOpsional) showToast(pesanOpsional, 'ok');
    return true;
  } catch (err) {
    if (warnEl) {
      warnEl.style.display = 'flex';
      warnEl.textContent = 'Gagal menyimpan data! Memori penyimpanan penuh atau diblokir browser. Segera tekan "Salin Teks JSON" di menu Belajar → Data.';
    }
    showToast('Gagal menyimpan ke memori HP!', 'err');
    return false;
  }
}

function updateInfoSimpan() {
  const sEl = document.getElementById('save-status-text');
  const bEl = document.getElementById('backup-status-text');
  if (sEl) {
    if (state.lastSavedAt) {
      const d = new Date(state.lastSavedAt);
      const jam = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      sEl.textContent = 'Tersimpan pukul ' + jam + ' (Lokal)';
    } else {
      sEl.textContent = 'Penyimpanan lokal aktif';
    }
  }
  if (bEl) {
    if (!state.lastBackupAt) {
      bEl.textContent = state.entries.length > 0 ? 'Disarankan backup JSON' : 'Belum ada backup';
    } else {
      const d = new Date(state.lastBackupAt);
      const hari = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
      bEl.textContent = hari === 0 ? 'Backup hari ini' : 'Backup ' + hari + ' hari lalu';
    }
  }
}

// ===== 4. TOAST & MODAL KUSTOM =====
let toastTimer = null;
function showToast(pesan, tipe) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = pesan;
  el.className = 'toast show ' + (tipe || '');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.className = 'toast';
  }, 2800);
}

function bukaModalKonfirmasi(opts) {
  const overlay = document.getElementById('modal-overlay');
  const titleEl = document.getElementById('modal-title');
  const msgEl = document.getElementById('modal-message');
  const extraEl = document.getElementById('modal-extra');
  const btnCancel = document.getElementById('modal-cancel');
  const btnOk = document.getElementById('modal-confirm');
  if (!overlay) return;

  titleEl.textContent = opts.title || 'Konfirmasi';
  msgEl.textContent = opts.message || '';
  extraEl.innerHTML = opts.extraHtml || '';
  btnOk.textContent = opts.confirmText || 'Ya, Lanjutkan';
  btnOk.className = opts.danger ? 'btn-danger' : 'btn-primary';
  btnCancel.style.display = opts.hideCancel ? 'none' : 'inline-flex';
  btnCancel.textContent = opts.cancelText || 'Batal';

  function tutup() {
    overlay.style.display = 'none';
    btnCancel.onclick = null;
    btnOk.onclick = null;
  }

  btnCancel.onclick = function () {
    tutup();
    if (opts.onCancel) opts.onCancel();
  };
  btnOk.onclick = function () {
    const fn = opts.onConfirm;
    tutup();
    if (fn) fn();
  };
  overlay.style.display = 'flex';
}

// ===== 5. NAVIGASI =====
function pindahHalaman(idHalaman) {
  document.querySelectorAll('.page').forEach(function (p) {
    p.classList.remove('active');
  });
  const target = document.getElementById(idHalaman);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-target') === idHalaman);
  });

  try { localStorage.setItem('akuntansi_ai_last_page', idHalaman); } catch (e) {}
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function pindahSubtab(group, idSubtab) {
  document.querySelectorAll('.subtab-content[data-group="' + group + '"]').forEach(function (el) {
    el.classList.remove('active');
  });
  const target = document.getElementById(idSubtab);
  if (target) target.classList.add('active');

  document.querySelectorAll('.subtab-bar[data-group="' + group + '"] .subtab-btn').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-subtab') === idSubtab);
  });

  try { localStorage.setItem('akuntansi_ai_last_sub_' + group, idSubtab); } catch (e) {}
}

function bukaPanelData() {
  pindahHalaman('page-belajar');
  pindahSubtab('belajar', 'sub-data');
}

function bukaCatatBaru() {
  batalEdit();
  pindahHalaman('page-catat');
  pindahSubtab('catat', 'sub-form-jurnal');
}

// ===== 6. PERIODE & NAMA USAHA =====
function daftarSemuaPeriode() {
  const setP = new Set(state.customPeriods || []);
  state.entries.forEach(function (e) {
    const p = ambilPeriodeDariTanggal(e.tgl);
    if (p) setP.add(p);
  });
  setP.add(ambilPeriodeDariTanggal(tanggalLokalSekarang()));
  return Array.from(setP).sort().reverse();
}

function periodeTerkunci(periode) {
  return state.lockedPeriods.includes(periode);
}

function renderContextBar() {
  const nameEl = document.getElementById('ctx-business-name');
  const inputName = document.getElementById('input-business-name');
  const sel = document.getElementById('global-period');
  const lockBadge = document.getElementById('ctx-lock-badge');
  const btnLock = document.getElementById('btn-toggle-lock');

  if (nameEl) nameEl.textContent = state.businessName || 'Usaha Saya';
  if (inputName && document.activeElement !== inputName) inputName.value = state.businessName || '';

  const list = daftarSemuaPeriode();
  if (sel) {
    sel.innerHTML = '<option value="SEMUA">Semua Periode</option>';
    list.forEach(function (p) {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = namaBulanIndo(p) + (periodeTerkunci(p) ? ' 🔒' : '');
      sel.appendChild(opt);
    });
    if (state.activePeriod !== 'SEMUA' && !list.includes(state.activePeriod)) {
      state.activePeriod = 'SEMUA';
    }
    sel.value = state.activePeriod;
  }

  const isLocked = state.activePeriod !== 'SEMUA' && periodeTerkunci(state.activePeriod);
  if (lockBadge) lockBadge.style.display = isLocked ? 'inline-block' : 'none';
  if (btnLock) {
    if (state.activePeriod === 'SEMUA') {
      btnLock.textContent = 'Pilih Bulan untuk Kunci';
      btnLock.disabled = true;
    } else {
      btnLock.disabled = false;
      btnLock.textContent = isLocked ? 'Buka Kunci Periode' : 'Kunci Periode Ini';
    }
  }
}

function ubahPeriodeAktif(periode) {
  state.activePeriod = periode || 'SEMUA';
  simpanState();
  renderSemua();
}

function simpanNamaUsaha() {
  const val = (document.getElementById('input-business-name').value || '').trim();
  if (!val) {
    showToast('Nama usaha tidak boleh kosong.', 'err');
    return;
  }
  state.businessName = val;
  simpanState('Nama usaha diperbarui.');
  renderContextBar();
  updatePrintHeader();
}

function toggleKunciPeriode() {
  const p = state.activePeriod;
  if (p === 'SEMUA') return;
  if (periodeTerkunci(p)) {
    bukaModalKonfirmasi({
      title: 'Buka Kunci Periode?',
      message: 'Periode ' + namaBulanIndo(p) + ' akan dibuka kembali sehingga transaksi di bulan ini bisa diubah atau dihapus.',
      confirmText: 'Buka Kunci',
      onConfirm: function () {
        state.lockedPeriods = state.lockedPeriods.filter(function (x) { return x !== p; });
        simpanState('Kunci periode dibuka.');
        renderContextBar();
      }
    });
  } else {
    bukaModalKonfirmasi({
      title: 'Kunci Periode Tutup Buku?',
      message: 'Transaksi pada ' + namaBulanIndo(p) + ' akan dilindungi dari perubahan/penghapusan yang tidak disengaja.',
      confirmText: 'Kunci Periode',
      onConfirm: function () {
        state.lockedPeriods.push(p);
        simpanState('Periode berhasil dikunci.');
        renderContextBar();
      }
    });
  }
}

function tambahPeriodeManual() {
  bukaModalKonfirmasi({
    title: 'Tambah Periode Akuntansi',
    message: 'Masukkan bulan & tahun (format YYYY-MM) yang ingin ditambahkan:',
    extraHtml: '<div class="form-group" style="margin-top:6px;"><input type="month" id="modal-month-input" value="' + ambilPeriodeDariTanggal(tanggalLokalSekarang()) + '" /></div>',
    confirmText: 'Tambah',
    onConfirm: function () {
      const inp = document.getElementById('modal-month-input');
      const val = inp ? inp.value : '';
      if (!/^\d{4}-\d{2}$/.test(val)) {
        showToast('Format periode tidak valid.', 'err');
        return;
      }
      if (!state.customPeriods.includes(val)) state.customPeriods.push(val);
      state.activePeriod = val;
      simpanState('Periode ' + namaBulanIndo(val) + ' diaktifkan.');
      renderSemua();
    }
  });
}

// ===== 7. HELPER COA & KELOLA AKUN KUSTOM =====
function cariAkun(kode) {
  return state.coa.find(function (a) { return a.kode === kode; }) || {
    kode: kode, nama: 'Akun ' + kode, kelompok: 'Aset', sub: 'Lancar', normal: 'Debit', inti: false
  };
}

function isiSelectAkun(selectEl, defaultKode, tambahSemua) {
  if (!selectEl) return;
  const prev = selectEl.value;
  selectEl.innerHTML = '';
  if (tambahSemua) {
    const oAll = document.createElement('option');
    oAll.value = 'ALL';
    oAll.textContent = tambahSemua;
    selectEl.appendChild(oAll);
  }
  state.coa.forEach(function (a) {
    const opt = document.createElement('option');
    opt.value = a.kode;
    opt.textContent = a.kode + ' — ' + a.nama;
    selectEl.appendChild(opt);
  });
  if (prev && Array.from(selectEl.options).some(function (o) { return o.value === prev; })) {
    selectEl.value = prev;
  } else if (defaultKode && Array.from(selectEl.options).some(function (o) { return o.value === defaultKode; })) {
    selectEl.value = defaultKode;
  }
}

function renderDropdownAkun() {
  isiSelectAkun(document.getElementById('simple-debit'), '1101', false);
  isiSelectAkun(document.getElementById('simple-kredit'), '3101', false);
  isiSelectAkun(document.getElementById('filter-akun-riwayat'), 'ALL', 'Semua Akun');
  isiSelectAkun(document.getElementById('buku-filter'), 'ALL', 'Semua Akun yang Ada Mutasi');
}

function sesuaikanSubKelompok() {
  const kel = document.getElementById('coa-kelompok').value;
  const subEl = document.getElementById('coa-sub');
  const normEl = document.getElementById('coa-normal');
  const opsi = {
    Aset: [['Lancar', 'Aset Lancar'], ['Tetap', 'Aset Tetap'], ['TetapKontra', 'Kontra Aset Tetap']],
    Liabilitas: [['JangkaPendek', 'Jangka Pendek'], ['JangkaPanjang', 'Jangka Panjang']],
    Ekuitas: [['Modal', 'Modal Pemilik'], ['Prive', 'Prive']],
    Pendapatan: [['Usaha', 'Pendapatan']],
    Beban: [['Usaha', 'Beban']]
  };
  subEl.innerHTML = '';
  (opsi[kel] || [['Usaha', kel]]).forEach(function (p) {
    const opt = document.createElement('option');
    opt.value = p[0];
    opt.textContent = p[1];
    subEl.appendChild(opt);
  });
  normEl.value = (kel === 'Aset' || kel === 'Beban') ? 'Debit' : 'Kredit';
}

function renderCOA() {
  const tbody = document.getElementById('coa-tbody');
  const countEl = document.getElementById('coa-count');
  if (countEl) countEl.textContent = state.coa.length;
  if (!tbody) return;

  tbody.innerHTML = '';
  state.coa.forEach(function (a) {
    const dipakai = state.entries.some(function (e) {
      return e.lines.some(function (l) { return l.kode === a.kode; });
    });
    const tr = document.createElement('tr');
    const aksiHtml = a.inti
      ? '<span class="small-note">Inti</span>'
      : '<button type="button" class="btn-mini edit" onclick="mulaiEditCOA(\'' + a.kode + '\')">Ubah</button> ' +
        (dipakai ? '<span class="small-note">Dipakai</span>' : '<button type="button" class="btn-mini danger" onclick="konfirmasiHapusCOA(\'' + a.kode + '\')">Hapus</button>');
    tr.innerHTML =
      '<td><strong>' + escapeHtml(a.kode) + '</strong></td>' +
      '<td class="col-wrap">' + escapeHtml(a.nama) + '</td>' +
      '<td>' + escapeHtml(a.kelompok) + '</td>' +
      '<td>' + escapeHtml(a.normal) + '</td>' +
      '<td>' + aksiHtml + '</td>';
    tbody.appendChild(tr);
  });
}

function mulaiEditCOA(kode) {
  const a = cariAkun(kode);
  uiState.editingCoaKode = kode;
  document.getElementById('coa-form-title').textContent = 'Ubah Akun: ' + kode;
  document.getElementById('coa-kode').value = a.kode;
  document.getElementById('coa-kode').disabled = true;
  document.getElementById('coa-nama').value = a.nama;
  document.getElementById('coa-kelompok').value = a.kelompok;
  sesuaikanSubKelompok();
  document.getElementById('coa-sub').value = a.sub;
  document.getElementById('coa-normal').value = a.normal;
  document.getElementById('btn-simpan-coa').textContent = 'Simpan Perubahan';
  document.getElementById('btn-batal-coa').style.display = 'inline-flex';
  document.getElementById('coa-error').style.display = 'none';
}

function batalEditCOA() {
  uiState.editingCoaKode = null;
  document.getElementById('coa-form-title').textContent = 'Tambah Akun Baru (COA)';
  document.getElementById('coa-kode').value = '';
  document.getElementById('coa-kode').disabled = false;
  document.getElementById('coa-nama').value = '';
  document.getElementById('btn-simpan-coa').textContent = 'Simpan Akun';
  document.getElementById('btn-batal-coa').style.display = 'none';
  document.getElementById('coa-error').style.display = 'none';
}

function simpanAkunCOA() {
  const kode = document.getElementById('coa-kode').value.trim();
  const nama = document.getElementById('coa-nama').value.trim();
  const kelompok = document.getElementById('coa-kelompok').value;
  const sub = document.getElementById('coa-sub').value;
  const normal = document.getElementById('coa-normal').value;
  const errBox = document.getElementById('coa-error');

  if (!/^\d{4}$/.test(kode)) {
    errBox.style.display = 'block';
    errBox.textContent = 'Kode akun harus 4 digit angka (contoh: 5109).';
    return;
  }
  if (!nama) {
    errBox.style.display = 'block';
    errBox.textContent = 'Nama akun wajib diisi.';
    return;
  }

  if (uiState.editingCoaKode) {
    const idx = state.coa.findIndex(function (a) { return a.kode === uiState.editingCoaKode; });
    if (idx >= 0) {
      state.coa[idx] = Object.assign({}, state.coa[idx], { nama: nama, kelompok: kelompok, sub: sub, normal: normal });
    }
    batalEditCOA();
    simpanState('Akun ' + kode + ' diperbarui.');
  } else {
    if (state.coa.some(function (a) { return a.kode === kode; })) {
      errBox.style.display = 'block';
      errBox.textContent = 'Kode akun ' + kode + ' sudah terdaftar.';
      return;
    }
    state.coa.push({ kode: kode, nama: nama, kelompok: kelompok, sub: sub, normal: normal, inti: false });
    state.coa.sort(function (a, b) { return a.kode.localeCompare(b.kode); });
    batalEditCOA();
    simpanState('Akun baru ' + kode + ' ditambahkan.');
  }
  renderSemua();
}

function konfirmasiHapusCOA(kode) {
  const a = cariAkun(kode);
  bukaModalKonfirmasi({
    title: 'Hapus Akun?',
    message: 'Hapus akun ' + a.kode + ' — ' + a.nama + ' dari Daftar Akun?',
    confirmText: 'Hapus',
    danger: true,
    onConfirm: function () {
      state.coa = state.coa.filter(function (c) { return c.kode !== kode; });
      simpanState('Akun dihapus.');
      renderSemua();
    }
  });
}

// ===== 8. INPUT JURNAL (SEDERHANA & MAJEMUK, VALIDASI & ANTI-DUPLIKAT) =====
function updatePreviewNominal(inputId, previewId) {
  const raw = document.getElementById(inputId).value.trim();
  const prev = document.getElementById(previewId);
  if (!prev) return;
  if (!raw) { prev.textContent = 'Pratinjau: Rp0'; return; }
  const val = parseIntegerPositif(raw);
  prev.textContent = val === null ? 'Gunakan angka bulat positif tanpa titik/koma' : 'Pratinjau: ' + formatRupiah(val);
}

function gantiJenisJurnal() {
  // Saat ubah jenis, default akun tetap relevan
  if (uiState.editingEntryId || uiState.inputMode !== 'simple') return;
  const s = document.getElementById('entry-sumber').value;
  if (s === 'AJP') {
    document.getElementById('simple-debit').value = '5107';
    document.getElementById('simple-kredit').value = '1202';
  }
}

function gantiModeInput(mode) {
  uiState.inputMode = mode;
  document.getElementById('btn-mode-simple').classList.toggle('active', mode === 'simple');
  document.getElementById('btn-mode-compound').classList.toggle('active', mode === 'compound');
  document.getElementById('input-mode-simple').style.display = mode === 'simple' ? 'block' : 'none';
  document.getElementById('input-mode-compound').style.display = mode === 'compound' ? 'block' : 'none';
  document.getElementById('entry-error').style.display = 'none';
  if (mode === 'compound') renderBarisMajemuk();
}

function renderBarisMajemuk() {
  const wadah = document.getElementById('compound-lines');
  if (!wadah) return;
  wadah.innerHTML = '';

  uiState.compoundDraft.forEach(function (ln, idx) {
    const div = document.createElement('div');
    div.className = 'cmp-line';
    let opts = '';
    state.coa.forEach(function (a) {
      opts += '<option value="' + a.kode + '"' + (ln.kode === a.kode ? ' selected' : '') + '>' + a.kode + ' — ' + escapeHtml(a.nama) + '</option>';
    });
    div.innerHTML =
      '<div class="cmp-line-head"><span>Baris ' + (idx + 1) + '</span>' +
      (uiState.compoundDraft.length > 2 ? '<button type="button" class="btn-mini danger" onclick="hapusBarisMajemuk(' + idx + ')">Hapus</button>' : '') +
      '</div>' +
      '<div class="form-group" style="margin-bottom:6px;"><select onchange="updateDraftMajemuk(' + idx + ',\'kode\',this.value)">' + opts + '</select></div>' +
      '<div class="form-grid-2">' +
        '<div class="form-group" style="margin-bottom:0;"><label>Debit (Rp)</label><input type="number" inputmode="numeric" step="1" min="0" value="' + escapeHtml(ln.debit) + '" placeholder="0" oninput="updateDraftMajemuk(' + idx + ',\'debit\',this.value)" /></div>' +
        '<div class="form-group" style="margin-bottom:0;"><label>Kredit (Rp)</label><input type="number" inputmode="numeric" step="1" min="0" value="' + escapeHtml(ln.kredit) + '" placeholder="0" oninput="updateDraftMajemuk(' + idx + ',\'kredit\',this.value)" /></div>' +
      '</div>';
    wadah.appendChild(div);
  });
  hitungRingkasanMajemuk();
}

function updateDraftMajemuk(idx, field, val) {
  if (!uiState.compoundDraft[idx]) return;
  uiState.compoundDraft[idx][field] = val;
  hitungRingkasanMajemuk();
}

function tambahBarisMajemuk() {
  uiState.compoundDraft.push({ kode: '2101', debit: '', kredit: '' });
  renderBarisMajemuk();
}

function hapusBarisMajemuk(idx) {
  if (uiState.compoundDraft.length <= 2) return;
  uiState.compoundDraft.splice(idx, 1);
  renderBarisMajemuk();
}

function hitungRingkasanMajemuk() {
  let d = 0, k = 0, adaInvalid = false;
  uiState.compoundDraft.forEach(function (ln) {
    const sd = String(ln.debit || '').trim();
    const sk = String(ln.kredit || '').trim();
    if (sd !== '') {
      const vd = parseIntegerBolehNegatif(sd);
      if (vd === null || vd < 0) adaInvalid = true;
      else d += vd;
    }
    if (sk !== '') {
      const vk = parseIntegerBolehNegatif(sk);
      if (vk === null || vk < 0) adaInvalid = true;
      else k += vk;
    }
    if (sd !== '' && sk !== '' && Number(sd) > 0 && Number(sk) > 0) adaInvalid = true;
  });
  const sel = d - k;
  document.getElementById('cmp-total-d').textContent = formatRupiah(d);
  document.getElementById('cmp-total-k').textContent = formatRupiah(k);
  document.getElementById('cmp-selisih').textContent = adaInvalid ? 'Input salah!' : formatRupiah(sel);
  const box = document.getElementById('compound-summary');
  if (box) {
    box.className = 'compound-summary ' + (!adaInvalid && d > 0 && sel === 0 ? 'ok' : (adaInvalid || d > 0 || k > 0 ? 'bad' : ''));
  }
}

function tandaTanganEntry(tgl, ket, lines) {
  const normLines = lines.slice().sort(function (a, b) {
    return (a.kode + ':' + a.debit + ':' + a.kredit).localeCompare(b.kode + ':' + b.debit + ':' + b.kredit);
  });
  return tgl + '|' + ket.trim().toLowerCase().replace(/\s+/g, ' ') + '|' + normLines.map(function (l) {
    return l.kode + ':' + l.debit + ':' + l.kredit;
  }).join(',');
}

function bersihkanFormEntry() {
  document.getElementById('entry-ket').value = '';
  document.getElementById('entry-arus').value = 'auto';
  document.getElementById('simple-nominal').value = '';
  document.getElementById('simple-preview').textContent = 'Pratinjau: Rp0';
  document.getElementById('entry-error').style.display = 'none';
  uiState.compoundDraft = [
    { kode: '1101', debit: '', kredit: '' },
    { kode: '3101', debit: '', kredit: '' }
  ];
  if (uiState.inputMode === 'compound') renderBarisMajemuk();
}

function batalEdit() {
  uiState.editingEntryId = null;
  document.getElementById('edit-mode-banner').style.display = 'none';
  document.getElementById('btn-simpan-entry').textContent = 'Simpan Transaksi';
  document.getElementById('entry-tgl').value = tanggalLokalSekarang();
  bersihkanFormEntry();
}

function mulaiEditEntry(id) {
  const e = state.entries.find(function (x) { return x.id === id; });
  if (!e) return;
  if (periodeTerkunci(ambilPeriodeDariTanggal(e.tgl))) {
    showToast('Periode ' + namaBulanIndo(ambilPeriodeDariTanggal(e.tgl)) + ' terkunci. Buka kunci di Beranda dulu.', 'warn');
    return;
  }
  uiState.editingEntryId = id;
  document.getElementById('edit-mode-banner').style.display = 'flex';
  document.getElementById('edit-ref-label').textContent = e.ref;
  document.getElementById('btn-simpan-entry').textContent = 'Simpan Perubahan';
  document.getElementById('entry-sumber').value = e.sumber;
  document.getElementById('entry-tgl').value = e.tgl;
  document.getElementById('entry-ket').value = e.ket;
  document.getElementById('entry-arus').value = e.arus || 'auto';
  document.getElementById('entry-error').style.display = 'none';

  const isSimple = e.lines.length === 2 && e.lines.filter(function (l) { return l.debit > 0; }).length === 1 && e.lines.filter(function (l) { return l.kredit > 0; }).length === 1;
  if (isSimple) {
    gantiModeInput('simple');
    const ld = e.lines.find(function (l) { return l.debit > 0; });
    const lk = e.lines.find(function (l) { return l.kredit > 0; });
    document.getElementById('simple-debit').value = ld.kode;
    document.getElementById('simple-kredit').value = lk.kode;
    document.getElementById('simple-nominal').value = String(ld.debit);
    updatePreviewNominal('simple-nominal', 'simple-preview');
  } else {
    uiState.compoundDraft = e.lines.map(function (l) {
      return { kode: l.kode, debit: l.debit ? String(l.debit) : '', kredit: l.kredit ? String(l.kredit) : '' };
    });
    gantiModeInput('compound');
  }
  pindahHalaman('page-catat');
  pindahSubtab('catat', 'sub-form-jurnal');
}

function simpanTransaksiJurnal() {
  if (uiState.isSaving) return;
  const errBox = document.getElementById('entry-error');
  const btn = document.getElementById('btn-simpan-entry');
  errBox.style.display = 'none';

  const sumber = document.getElementById('entry-sumber').value;
  const tgl = document.getElementById('entry-tgl').value;
  const ket = document.getElementById('entry-ket').value.trim();
  const arus = document.getElementById('entry-arus').value;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) {
    errBox.style.display = 'block';
    errBox.textContent = 'Tanggal transaksi wajib diisi.';
    return;
  }
  const periode = ambilPeriodeDariTanggal(tgl);
  if (periodeTerkunci(periode)) {
    errBox.style.display = 'block';
    errBox.textContent = 'Periode ' + namaBulanIndo(periode) + ' sedang terkunci. Buka kunci di Beranda jika ingin menambah atau mengubah transaksi.';
    return;
  }
  if (!ket) {
    errBox.style.display = 'block';
    errBox.textContent = 'Keterangan transaksi wajib diisi agar riwayat mudah ditelusuri.';
    return;
  }

  let lines = [];
  if (uiState.inputMode === 'simple') {
    const kd = document.getElementById('simple-debit').value;
    const kk = document.getElementById('simple-kredit').value;
    const nom = parseIntegerPositif(document.getElementById('simple-nominal').value);
    if (kd === kk) {
      errBox.style.display = 'block';
      errBox.textContent = 'Akun Debit dan Akun Kredit tidak boleh sama.';
      return;
    }
    if (nom === null) {
      errBox.style.display = 'block';
      errBox.textContent = 'Nominal wajib berupa angka bulat lebih besar dari Rp0 (tanpa titik atau desimal).';
      return;
    }
    lines = [
      { kode: kd, debit: nom, kredit: 0 },
      { kode: kk, debit: 0, kredit: nom }
    ];
  } else {
    let totalD = 0, totalK = 0;
    for (let i = 0; i < uiState.compoundDraft.length; i++) {
      const ln = uiState.compoundDraft[i];
      const sd = String(ln.debit || '').trim();
      const sk = String(ln.kredit || '').trim();
      const vd = sd === '' ? 0 : parseIntegerBolehNegatif(sd);
      const vk = sk === '' ? 0 : parseIntegerBolehNegatif(sk);
      if (vd === null || vk === null || vd < 0 || vk < 0) {
        errBox.style.display = 'block';
        errBox.textContent = 'Baris ' + (i + 1) + ': Gunakan bilangan bulat tidak negatif (tanpa titik/desimal).';
        return;
      }
      if (vd > 0 && vk > 0) {
        errBox.style.display = 'block';
        errBox.textContent = 'Baris ' + (i + 1) + ': Isi kolom Debit ATAU Kredit saja, jangan keduanya sekaligus.';
        return;
      }
      if (vd === 0 && vk === 0) continue;
      totalD += vd;
      totalK += vk;
      lines.push({ kode: ln.kode, debit: vd, kredit: vk });
    }
    if (lines.length < 2) {
      errBox.style.display = 'block';
      errBox.textContent = 'Jurnal majemuk membutuhkan minimal 2 baris bernilai lebih dari Rp0.';
      return;
    }
    if (totalD !== totalK) {
      errBox.style.display = 'block';
      errBox.textContent = 'Transaksi ditolak! Total Debit (' + formatRupiah(totalD) + ') tidak sama dengan Total Kredit (' + formatRupiah(totalK) + '). Selisih: ' + formatRupiah(totalD - totalK) + '.';
      return;
    }
  }

  // Cek potensi transaksi ganda
  const sig = tandaTanganEntry(tgl, ket, lines);
  const adaDuplikat = state.entries.some(function (e) {
    if (uiState.editingEntryId && e.id === uiState.editingEntryId) return false;
    return tandaTanganEntry(e.tgl, e.ket, e.lines) === sig;
  });

  function eksekusiSimpan() {
    uiState.isSaving = true;
    btn.disabled = true;
    try {
      if (uiState.editingEntryId) {
        const idx = state.entries.findIndex(function (e) { return e.id === uiState.editingEntryId; });
        if (idx >= 0) {
          const old = state.entries[idx];
          state.entries[idx] = {
            id: old.id, ref: old.ref, sumber: sumber, tgl: tgl, ket: ket, arus: arus, lines: lines
          };
        }
        batalEdit();
        simpanState('Transaksi diperbarui & laporan dihitung ulang.');
      } else {
        const prefix = sumber === 'AJP' ? 'AJP' : 'JU';
        const num = sumber === 'AJP' ? state.seqAJP++ : state.seqJU++;
        state.entries.push({
          id: buatId(prefix.toLowerCase()),
          ref: prefix + '-' + String(num).padStart(3, '0'),
          sumber: sumber, tgl: tgl, ket: ket, arus: arus, lines: lines
        });
        bersihkanFormEntry();
        simpanState('Transaksi ' + prefix + '-' + String(num).padStart(3, '0') + ' tersimpan.');
      }
      if (state.activePeriod !== 'SEMUA' && state.activePeriod !== periode) {
        state.activePeriod = periode;
        showToast('Periode aktif disesuaikan ke ' + namaBulanIndo(periode) + '.', 'ok');
      }
      renderSemua();
    } finally {
      uiState.isSaving = false;
      btn.disabled = false;
    }
  }

  if (adaDuplikat) {
    bukaModalKonfirmasi({
      title: 'Peringatan Transaksi Serupa',
      message: 'Sudah ada transaksi dengan tanggal, keterangan, akun, dan nominal yang persis sama. Yakin ingin tetap menyimpan?',
      confirmText: 'Tetap Simpan',
      onConfirm: eksekusiSimpan
    });
  } else {
    eksekusiSimpan();
  }
}

function konfirmasiHapusEntry(id) {
  const e = state.entries.find(function (x) { return x.id === id; });
  if (!e) return;
  if (periodeTerkunci(ambilPeriodeDariTanggal(e.tgl))) {
    showToast('Periode transaksi ini terkunci. Buka kunci di Beranda dulu.', 'warn');
    return;
  }
  bukaModalKonfirmasi({
    title: 'Hapus Transaksi?',
    message: 'Hapus ' + e.ref + ' — "' + e.ket + '" (' + e.tgl + ')? Seluruh Buku Besar, Neraca Saldo, dan Laporan Keuangan akan langsung diperbarui.',
    confirmText: 'Ya, Hapus',
    danger: true,
    onConfirm: function () {
      state.entries = state.entries.filter(function (x) { return x.id !== id; });
      if (uiState.editingEntryId === id) batalEdit();
      simpanState('Transaksi dihapus & laporan diperbarui.');
      renderSemua();
    }
  });
}

// ===== 9. MESIN AKUNTANSI MULTI-PERIODE (SINGLE SOURCE OF TRUTH) =====
function klasifikasiArusKas(entry, lawanKode) {
  if (entry.arus && entry.arus !== 'auto') return entry.arus;
  if (lawanKode.startsWith('12')) return 'investasi';
  if (lawanKode.startsWith('22') || lawanKode === '3101' || lawanKode === '3102') return 'pendanaan';
  return 'operasi';
}

function hitungSiklus() {
  const pAktif = state.activePeriod;
  const semuaSorted = state.entries.slice().sort(function (a, b) {
    const cmp = a.tgl.localeCompare(b.tgl);
    if (cmp !== 0) return cmp;
    return a.ref.localeCompare(b.ref);
  });

  const priorEntries = pAktif === 'SEMUA' ? [] : semuaSorted.filter(function (e) {
    return ambilPeriodeDariTanggal(e.tgl) < pAktif;
  });
  const currEntries = pAktif === 'SEMUA' ? semuaSorted : semuaSorted.filter(function (e) {
    return ambilPeriodeDariTanggal(e.tgl) === pAktif;
  });

  const map = {};
  state.coa.forEach(function (a) {
    map[a.kode] = {
      akun: a,
      priorD: 0, priorK: 0,
      juD: 0, juK: 0,
      ajpD: 0, ajpK: 0,
      mutasi: []
    };
  });

  // Hitung saldo awal periode dari transaksi sebelum periode aktif
  let priorRev = 0, priorExp = 0, priorPrive = 0, priorModal3101 = 0, priorKas = 0;
  priorEntries.forEach(function (e) {
    e.lines.forEach(function (ln) {
      if (!map[ln.kode]) return;
      const a = map[ln.kode].akun;
      map[ln.kode].priorD += ln.debit;
      map[ln.kode].priorK += ln.kredit;
      if (a.kode === '1101') priorKas += (ln.debit - ln.kredit);
      if (a.kelompok === 'Pendapatan') priorRev += (ln.kredit - ln.debit);
      else if (a.kelompok === 'Beban') priorExp += (ln.debit - ln.kredit);
      else if (a.kode === '3102') priorPrive += (ln.debit - ln.kredit);
      else if (a.kode === '3101') priorModal3101 += (ln.kredit - ln.debit);
    });
  });

  // Akumulasi mutasi periode aktif
  let currSetoranModal = 0;
  currEntries.forEach(function (e) {
    e.lines.forEach(function (ln) {
      if (!map[ln.kode]) return;
      if (e.sumber === 'JU') {
        map[ln.kode].juD += ln.debit;
        map[ln.kode].juK += ln.kredit;
      } else {
        map[ln.kode].ajpD += ln.debit;
        map[ln.kode].ajpK += ln.kredit;
      }
      if (ln.kode === '3101') currSetoranModal += (ln.kredit - ln.debit);
      map[ln.kode].mutasi.push({
        tgl: e.tgl, ref: e.ref, sumber: e.sumber, ket: e.ket, debit: ln.debit, kredit: ln.kredit
      });
    });
  });

  // Untuk Neraca Saldo & Lajur: akun riil membawa saldo awal; akun nominal hanya periode aktif (saldo laba/rugi/prive lampau digulung ke 3101)
  const labaLampauBersih = priorRev - priorExp - priorPrive;
  const rows = [];
  const totals = {
    nsD: 0, nsK: 0,
    ajpD: 0, ajpK: 0,
    nsdD: 0, nsdK: 0,
    lrD: 0, lrK: 0,
    nrcD: 0, nrcK: 0
  };

  state.coa.forEach(function (a) {
    const m = map[a.kode];
    let openingNet = 0; // + = Debit, - = Kredit
    if (a.kelompok !== 'Pendapatan' && a.kelompok !== 'Beban' && a.kode !== '3102') {
      openingNet = m.priorD - m.priorK;
      if (a.kode === '3101') openingNet -= labaLampauBersih; // Kredit menambah minus
    }

    const juNet = openingNet + (m.juD - m.juK);
    const nsD = juNet > 0 ? juNet : 0;
    const nsK = juNet < 0 ? -juNet : 0;

    const ajpD = m.ajpD;
    const ajpK = m.ajpK;

    const adjNet = juNet + (ajpD - ajpK);
    const nsdD = adjNet > 0 ? adjNet : 0;
    const nsdK = adjNet < 0 ? -adjNet : 0;

    const isLR = a.kelompok === 'Pendapatan' || a.kelompok === 'Beban';
    const lrD = isLR ? nsdD : 0;
    const lrK = isLR ? nsdK : 0;
    const nrcD = isLR ? 0 : nsdD;
    const nrcK = isLR ? 0 : nsdK;

    totals.nsD += nsD; totals.nsK += nsK;
    totals.ajpD += ajpD; totals.ajpK += ajpK;
    totals.nsdD += nsdD; totals.nsdK += nsdK;
    totals.lrD += lrD; totals.lrK += lrK;
    totals.nrcD += nrcD; totals.nrcK += nrcK;

    rows.push({
      akun: a, openingNet: openingNet,
      nsD: nsD, nsK: nsK,
      ajpD: ajpD, ajpK: ajpK,
      nsdD: nsdD, nsdK: nsdK,
      lrD: lrD, lrK: lrK,
      nrcD: nrcD, nrcK: nrcK,
      netDebit: adjNet, netKredit: -adjNet,
      mutasi: m.mutasi
    });
  });

  const labaBersih = totals.lrK - totals.lrD;
  const posPendapatan = rows.filter(function (r) { return r.akun.kelompok === 'Pendapatan' && r.netKredit !== 0; });
  const posBeban = rows.filter(function (r) { return r.akun.kelompok === 'Beban' && r.netDebit !== 0; });
  const totalPendapatan = posPendapatan.reduce(function (s, r) { return s + r.netKredit; }, 0);
  const totalBeban = posBeban.reduce(function (s, r) { return s + r.netDebit; }, 0);

  const modalAwalPeriode = priorModal3101 + labaLampauBersih;
  const rPrive = rows.find(function (r) { return r.akun.kode === '3102'; });
  const prive = rPrive ? rPrive.netDebit : 0;
  const modalAkhir = modalAwalPeriode + currSetoranModal + labaBersih - prive;

  const asetLancar = rows.filter(function (r) { return r.akun.sub === 'Lancar' && r.netDebit !== 0; });
  const asetTetap = rows.filter(function (r) { return (r.akun.sub === 'Tetap' || r.akun.sub === 'TetapKontra') && r.netDebit !== 0; });
  const totalAsetLancar = asetLancar.reduce(function (s, r) { return s + r.netDebit; }, 0);
  const nilaiBukuTetap = asetTetap.reduce(function (s, r) { return s + r.netDebit; }, 0);
  const totalAset = totalAsetLancar + nilaiBukuTetap;

  const posLiabilitasPendek = rows.filter(function (r) { return r.akun.kelompok === 'Liabilitas' && r.akun.sub !== 'JangkaPanjang' && r.netKredit !== 0; });
  const posLiabilitasPanjang = rows.filter(function (r) { return r.akun.kelompok === 'Liabilitas' && r.akun.sub === 'JangkaPanjang' && r.netKredit !== 0; });
  const totalLiabilitas = posLiabilitasPendek.concat(posLiabilitasPanjang).reduce(function (s, r) { return s + r.netKredit; }, 0);
  const totalPasiva = totalLiabilitas + modalAkhir;
  const selisihNeraca = totalAset - totalPasiva;

  // Arus Kas (Metode Langsung mendukung jurnal sederhana & majemuk)
  let arusOperasi = 0, arusInvestasi = 0, arusPendanaan = 0;
  const detailOperasi = [], detailInvestasi = [], detailPendanaan = [];
  currEntries.forEach(function (e) {
    const kasLines = e.lines.filter(function (l) { return l.kode === '1101'; });
    if (kasLines.length === 0) return;
    const netKas = kasLines.reduce(function (s, l) { return s + (l.debit - l.kredit); }, 0);
    if (netKas === 0) return;
    const nonKasLines = e.lines.filter(function (l) { return l.kode !== '1101'; });
    // Cari akun lawan utama untuk klasifikasi otomatis
    const lawanKode = nonKasLines.length > 0 ? nonKasLines[0].kode : '5108';
    const kat = klasifikasiArusKas(e, lawanKode);
    const labelLawan = nonKasLines.length === 1 ? cariAkun(lawanKode).nama : 'Multi-akun';
    const item = { ket: e.ref + ' ' + e.ket + ' (' + labelLawan + ')', nilai: netKas };
    if (kat === 'investasi') { arusInvestasi += netKas; detailInvestasi.push(item); }
    else if (kat === 'pendanaan') { arusPendanaan += netKas; detailPendanaan.push(item); }
    else { arusOperasi += netKas; detailOperasi.push(item); }
  });
  const kenaikanKas = arusOperasi + arusInvestasi + arusPendanaan;
  const kasAkhirArus = priorKas + kenaikanKas;
  const rKas = rows.find(function (r) { return r.akun.kode === '1101'; });
  const kasNeraca = rKas ? rKas.netDebit : 0;

  // Persamaan Dasar Otomatis (berjalan per transaksi di periode aktif)
  let pdaKas = 0, pdaPiutang = 0, pdaPerl = 0, pdaAsetLain = 0, pdaLiab = 0, pdaEk = 0;
  // Mulai dari saldo awal periode
  rows.forEach(function (r) {
    if (r.openingNet === 0) return;
    if (r.akun.kode === '1101') pdaKas += r.openingNet;
    else if (r.akun.kode === '1102') pdaPiutang += r.openingNet;
    else if (r.akun.kode === '1103') pdaPerl += r.openingNet;
    else if (r.akun.kelompok === 'Aset') pdaAsetLain += r.openingNet;
    else if (r.akun.kelompok === 'Liabilitas') pdaLiab -= r.openingNet;
    else pdaEk -= r.openingNet;
  });
  const pdaOpening = { kas: pdaKas, piutang: pdaPiutang, perl: pdaPerl, asetLain: pdaAsetLain, liab: pdaLiab, ek: pdaEk };
  const pdaRows = [];
  currEntries.forEach(function (e) {
    e.lines.forEach(function (ln) {
      const a = cariAkun(ln.kode);
      const netD = ln.debit - ln.kredit;
      if (a.kode === '1101') pdaKas += netD;
      else if (a.kode === '1102') pdaPiutang += netD;
      else if (a.kode === '1103') pdaPerl += netD;
      else if (a.kelompok === 'Aset') pdaAsetLain += netD;
      else if (a.kelompok === 'Liabilitas') pdaLiab -= netD;
      else if (a.kelompok === 'Ekuitas' || a.kelompok === 'Pendapatan' || a.kelompok === 'Beban') pdaEk -= netD;
    });
    const totA = pdaKas + pdaPiutang + pdaPerl + pdaAsetLain;
    pdaRows.push({
      ref: e.ref, sumber: e.sumber, tgl: e.tgl, ket: e.ket,
      kas: pdaKas, piutang: pdaPiutang, perl: pdaPerl, asetLain: pdaAsetLain,
      totalAset: totA, liab: pdaLiab, ek: pdaEk, selisih: totA - (pdaLiab + pdaEk)
    });
  });

  // Total JU + AJP seimbang cek
  let totalAllD = 0, totalAllK = 0;
  currEntries.forEach(function (e) {
    e.lines.forEach(function (l) { totalAllD += l.debit; totalAllK += l.kredit; });
  });

  return {
    currEntries: currEntries,
    rows: rows,
    totals: totals,
    totalAllD: totalAllD, totalAllK: totalAllK,
    labaBersih: labaBersih,
    posPendapatan: posPendapatan, posBeban: posBeban,
    totalPendapatan: totalPendapatan, totalBeban: totalBeban,
    modalAwalPeriode: modalAwalPeriode,
    currSetoranModal: currSetoranModal,
    prive: prive, modalAkhir: modalAkhir,
    asetLancar: asetLancar, asetTetap: asetTetap,
    totalAsetLancar: totalAsetLancar, nilaiBukuTetap: nilaiBukuTetap,
    totalAset: totalAset,
    posLiabilitasPendek: posLiabilitasPendek,
    posLiabilitasPanjang: posLiabilitasPanjang,
    totalLiabilitas: totalLiabilitas,
    totalPasiva: totalPasiva, selisihNeraca: selisihNeraca,
    priorKas: priorKas, kenaikanKas: kenaikanKas,
    arusOperasi: arusOperasi, arusInvestasi: arusInvestasi, arusPendanaan: arusPendanaan,
    detailOperasi: detailOperasi, detailInvestasi: detailInvestasi, detailPendanaan: detailPendanaan,
    kasAkhirArus: kasAkhirArus, kasNeraca: kasNeraca,
    pdaOpening: pdaOpening, pdaRows: pdaRows,
    pdaFinal: { kas: pdaKas, piutang: pdaPiutang, perl: pdaPerl, asetLain: pdaAsetLain, totalAset: pdaKas + pdaPiutang + pdaPerl + pdaAsetLain, liab: pdaLiab, ek: pdaEk }
  };
}

// ===== 10. RENDER SELURUH HALAMAN =====
function renderDashboard(data) {
  document.getElementById('kpi-kas').textContent = formatRupiah(data.kasNeraca);
  document.getElementById('kpi-aset').textContent = formatRupiah(data.totalAset);
  document.getElementById('kpi-aset-note').textContent = 'L+E: ' + formatRupiah(data.totalPasiva);
  document.getElementById('kpi-laba').textContent = formatRupiah(data.labaBersih);
  document.getElementById('kpi-laba-note').textContent = data.labaBersih >= 0 ? 'Laba Bersih' : 'Rugi Bersih';
  document.getElementById('kpi-trx').textContent = String(data.currEntries.length);
  const cntJU = data.currEntries.filter(function (e) { return e.sumber === 'JU'; }).length;
  const cntAJP = data.currEntries.filter(function (e) { return e.sumber === 'AJP'; }).length;
  document.getElementById('kpi-trx-note').textContent = cntJU + ' JU • ' + cntAJP + ' AJP';

  const banner = document.getElementById('dash-integrity-banner');
  const selNS = data.totals.nsdD - data.totals.nsdK;
  const cocokKas = data.kasAkhirArus === data.kasNeraca;
  if (selNS === 0 && data.selisihNeraca === 0 && cocokKas) {
    banner.className = 'balance-banner balanced';
    banner.textContent = 'Uji Sistem: SEIMBANG (Debit = Kredit • Aset = L + E)';
  } else {
    const alasan = [];
    if (selNS !== 0) alasan.push('NS selisih ' + formatRupiah(selNS));
    if (data.selisihNeraca !== 0) alasan.push('Neraca selisih ' + formatRupiah(data.selisihNeraca));
    if (!cocokKas) alasan.push('Arus Kas ≠ Kas Neraca');
    banner.className = 'balance-banner unbalanced';
    banner.textContent = 'Perlu dicek: ' + alasan.join(' | ');
  }

  const mDone = state.materiSelesai.length;
  document.getElementById('dash-materi-prog').textContent = mDone + ' / ' + DAFTAR_MATERI.length;
  document.getElementById('dash-materi-bar').style.width = Math.round((mDone / DAFTAR_MATERI.length) * 100) + '%';

  let qBenar = 0;
  BANK_SOAL.forEach(function (q) { if (state.quizAnswers[q.id] === q.jawab) qBenar++; });
  document.getElementById('dash-quiz-prog').textContent = qBenar + ' / ' + BANK_SOAL.length;
  document.getElementById('dash-quiz-bar').style.width = Math.round((qBenar / BANK_SOAL.length) * 100) + '%';
}

function renderRiwayat() {
  const container = document.getElementById('riwayat-list');
  const sumEl = document.getElementById('riwayat-summary');
  if (!container) return;

  const q = (document.getElementById('search-q').value || '').trim().toLowerCase();
  const src = document.getElementById('filter-sumber').value;
  const sort = document.getElementById('filter-sort').value;
  const akunF = document.getElementById('filter-akun-riwayat').value;

  let list = state.entries.filter(function (e) {
    if (state.activePeriod !== 'SEMUA' && ambilPeriodeDariTanggal(e.tgl) !== state.activePeriod) return false;
    if (src !== 'ALL' && e.sumber !== src) return false;
    if (akunF !== 'ALL' && !e.lines.some(function (l) { return l.kode === akunF; })) return false;
    if (q) {
      const hay = [e.ref, e.tgl, e.ket, e.sumber].concat(e.lines.map(function (l) {
        return l.kode + ' ' + cariAkun(l.kode).nama + ' ' + l.debit + ' ' + l.kredit;
      })).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list.sort(function (a, b) {
    const cmp = a.tgl.localeCompare(b.tgl) || a.ref.localeCompare(b.ref);
    return sort === 'DESC' ? -cmp : cmp;
  });

  let sumNom = 0;
  list.forEach(function (e) { e.lines.forEach(function (l) { sumNom += l.debit; }); });
  if (sumEl) sumEl.textContent = 'Menampilkan ' + list.length + ' transaksi • Total Debit/Kredit: ' + formatRupiah(sumNom);

  if (list.length === 0) {
    container.innerHTML = '<div class="card"><p class="empty-row">Tidak ada transaksi yang cocok dengan filter saat ini.</p></div>';
    return;
  }

  container.innerHTML = '';
  list.forEach(function (e) {
    const locked = periodeTerkunci(ambilPeriodeDariTanggal(e.tgl));
    const totalD = e.lines.reduce(function (s, l) { return s + l.debit; }, 0);
    let linesHtml = '';
    e.lines.forEach(function (l) {
      const a = cariAkun(l.kode);
      const isK = l.kredit > 0;
      linesHtml += '<div class="history-line ' + (isK ? 'kredit' : '') + '">' +
        '<span>' + (isK ? 'K: ' : 'D: ') + escapeHtml(a.kode + ' ' + a.nama) + '</span>' +
        '<strong>' + formatRupiah(isK ? l.kredit : l.debit) + '</strong>' +
      '</div>';
    });
    const card = document.createElement('div');
    card.className = 'card history-card ' + (e.sumber === 'AJP' ? 'ajp' : '');
    card.innerHTML =
      '<div class="history-head">' +
        '<div>' +
          '<div class="history-ref"><span class="tag-src ' + (e.sumber === 'AJP' ? 'ajp' : '') + '">' + e.sumber + '</span> ' + escapeHtml(e.ref) + ' • ' + escapeHtml(e.tgl) + (locked ? ' 🔒' : '') + '</div>' +
          '<div class="history-ket">' + escapeHtml(e.ket) + '</div>' +
        '</div>' +
        '<div style="font-weight:800; color:#0f2a5c; font-size:0.86rem; white-space:nowrap;">' + formatRupiah(totalD) + '</div>' +
      '</div>' +
      linesHtml +
      '<div class="history-foot">' +
        '<span class="small-note">Arus kas: ' + escapeHtml(e.arus || 'auto') + '</span>' +
        '<div>' +
          '<button type="button" class="btn-mini edit" onclick="mulaiEditEntry(\'' + e.id + '\')">Ubah</button> ' +
          '<button type="button" class="btn-mini danger" onclick="konfirmasiHapusEntry(\'' + e.id + '\')">Hapus</button>' +
        '</div>' +
      '</div>';
    container.appendChild(card);
  });
}

function renderPersamaanOtomatis(data) {
  const tbody = document.getElementById('pda-auto-tbody');
  const tfoot = document.getElementById('pda-auto-tfoot');
  const banner = document.getElementById('pda-banner');
  if (!tbody || !tfoot) return;

  const op = data.pdaOpening;
  const opTotA = op.kas + op.piutang + op.perl + op.asetLain;
  let html = '';

  if (opTotA !== 0 || op.liab !== 0 || op.ek !== 0) {
    html += '<tr class="sub-total-row"><td>Saldo Awal Periode</td><td class="num">' + formatRupiah(op.kas) + '</td><td class="num">' + formatRupiah(op.piutang) + '</td><td class="num">' + formatRupiah(op.perl) + '</td><td class="num">' + formatRupiah(op.asetLain) + '</td><td class="num">' + formatRupiah(opTotA) + '</td><td class="num">' + formatRupiah(op.liab) + '</td><td class="num">' + formatRupiah(op.ek) + '</td><td class="tag-ok">OK</td></tr>';
  }

  if (data.pdaRows.length === 0) {
    html += '<tr><td colspan="9" class="empty-row">Belum ada transaksi jurnal di periode ini.</td></tr>';
  } else {
    data.pdaRows.forEach(function (r) {
      const ok = r.selisih === 0;
      html += '<tr>' +
        '<td><strong>' + escapeHtml(r.ref) + '</strong> ' + escapeHtml(r.ket) + '</td>' +
        '<td class="num">' + formatRupiah(r.kas) + '</td>' +
        '<td class="num">' + formatRupiah(r.piutang) + '</td>' +
        '<td class="num">' + formatRupiah(r.perl) + '</td>' +
        '<td class="num">' + formatRupiah(r.asetLain) + '</td>' +
        '<td class="num"><strong>' + formatRupiah(r.totalAset) + '</strong></td>' +
        '<td class="num">' + formatRupiah(r.liab) + '</td>' +
        '<td class="num">' + formatRupiah(r.ek) + '</td>' +
        '<td class="' + (ok ? 'tag-ok' : 'tag-err') + '">' + (ok ? 'OK' : 'Cek!') + '</td>' +
      '</tr>';
    });
  }
  tbody.innerHTML = html;

  const f = data.pdaFinal;
  const selAkhir = f.totalAset - (f.liab + f.ek);
  tfoot.innerHTML = '<tr class="total-row">' +
    '<td>Saldo Akhir</td>' +
    '<td class="num">' + formatRupiah(f.kas) + '</td>' +
    '<td class="num">' + formatRupiah(f.piutang) + '</td>' +
    '<td class="num">' + formatRupiah(f.perl) + '</td>' +
    '<td class="num">' + formatRupiah(f.asetLain) + '</td>' +
    '<td class="num">' + formatRupiah(f.totalAset) + '</td>' +
    '<td class="num">' + formatRupiah(f.liab) + '</td>' +
    '<td class="num">' + formatRupiah(f.ek) + '</td>' +
    '<td>' + (selAkhir === 0 ? 'SEIMBANG' : formatRupiah(selAkhir)) + '</td>' +
  '</tr>';

  if (banner) {
    banner.className = 'balance-banner ' + (selAkhir === 0 ? 'balanced' : 'unbalanced');
    banner.textContent = selAkhir === 0
      ? 'Persamaan Dasar: SEIMBANG (Aset ' + formatRupiah(f.totalAset) + ' = L ' + formatRupiah(f.liab) + ' + E ' + formatRupiah(f.ek) + ')'
      : 'Persamaan Dasar TIDAK SEIMBANG (Selisih ' + formatRupiah(selAkhir) + ')';
  }
}

// Simulator Latihan Mandiri
function renderSimulasi() {
  const tbody = document.getElementById('sim-tbody');
  if (!tbody) return;
  if (state.simulator.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-row">Belum ada catatan simulasi.</td></tr>';
    return;
  }
  let sA = 0, sL = 0, sE = 0;
  tbody.innerHTML = '';
  state.simulator.forEach(function (t) {
    sA += t.aset; sL += t.liabilitas; sE += t.ekuitas;
    tbody.innerHTML += '<tr><td class="col-wrap">' + escapeHtml(t.ket) + '</td><td class="num">' + formatRupiah(t.aset) + '</td><td class="num">' + formatRupiah(t.liabilitas) + '</td><td class="num">' + formatRupiah(t.ekuitas) + '</td><td><button type="button" class="btn-mini danger" onclick="konfirmasiHapusSimulasi(\'' + t.id + '\')">Hapus</button></td></tr>';
  });
  tbody.innerHTML += '<tr class="total-row"><td>Total</td><td class="num">' + formatRupiah(sA) + '</td><td class="num">' + formatRupiah(sL) + '</td><td class="num">' + formatRupiah(sE) + '</td><td>' + (sA === sL + sE ? 'OK' : 'Cek') + '</td></tr>';
}

function tambahSimulasi() {
  const ket = document.getElementById('sim-ket').value.trim();
  const a = parseIntegerBolehNegatif(document.getElementById('sim-aset').value);
  const l = parseIntegerBolehNegatif(document.getElementById('sim-liab').value);
  const e = parseIntegerBolehNegatif(document.getElementById('sim-ek').value);
  const err = document.getElementById('sim-error');

  if (!ket || a === null || l === null || e === null) {
    err.style.display = 'block';
    err.textContent = 'Isi keterangan dan gunakan bilangan bulat (boleh tanda minus).';
    return;
  }
  if (a === 0 && l === 0 && e === 0) {
    err.style.display = 'block';
    err.textContent = 'Minimal satu nominal tidak boleh nol.';
    return;
  }
  if (a !== l + e) {
    err.style.display = 'block';
    err.textContent = 'Tidak seimbang! Aset (' + formatRupiah(a) + ') ≠ L + E (' + formatRupiah(l + e) + '). Selisih ' + formatRupiah(a - (l + e)) + '.';
    return;
  }
  err.style.display = 'none';
  state.simulator.push({ id: buatId('sim'), ket: ket, aset: a, liabilitas: l, ekuitas: e });
  document.getElementById('sim-ket').value = '';
  document.getElementById('sim-aset').value = '0';
  document.getElementById('sim-liab').value = '0';
  document.getElementById('sim-ek').value = '0';
  simpanState('Simulasi ditambahkan.');
  renderSimulasi();
}

function konfirmasiHapusSimulasi(id) {
  bukaModalKonfirmasi({
    title: 'Hapus Baris Simulasi?',
    message: 'Hapus baris latihan mandiri ini?',
    confirmText: 'Hapus',
    danger: true,
    onConfirm: function () {
      state.simulator = state.simulator.filter(function (x) { return x.id !== id; });
      simpanState('Baris simulasi dihapus.');
      renderSimulasi();
    }
  });
}

function konfirmasiResetSimulasi() {
  bukaModalKonfirmasi({
    title: 'Reset Simulator?',
    message: 'Hapus seluruh baris pada simulator latihan mandiri? (Jurnal Umum utama tetap aman.)',
    confirmText: 'Reset',
    danger: true,
    onConfirm: function () {
      state.simulator = [];
      simpanState('Simulator dikosongkan.');
      renderSimulasi();
    }
  });
}

function renderBukuBesar() {
  const container = document.getElementById('buku-container');
  const filterEl = document.getElementById('buku-filter');
  if (!container) return;
  const filter = filterEl ? filterEl.value : 'ALL';
  const data = hitungSiklus();

  const list = data.rows.filter(function (r) {
    if (filter !== 'ALL') return r.akun.kode === filter;
    return r.mutasi.length > 0 || r.openingNet !== 0;
  });

  if (list.length === 0) {
    container.innerHTML = '<div class="card"><p class="empty-row">Belum ada mutasi akun pada periode ini.</p></div>';
    return;
  }

  container.innerHTML = '';
  list.forEach(function (r) {
    const isNormD = r.akun.normal === 'Debit';
    let saldo = isNormD ? r.openingNet : -r.openingNet;
    let bodyHtml = '';
    if (r.openingNet !== 0) {
      bodyHtml += '<tr class="sub-total-row"><td colspan="4">Saldo Awal Periode</td><td class="num">' + formatRupiah(saldo) + '</td></tr>';
    }
    r.mutasi.forEach(function (m) {
      saldo += isNormD ? (m.debit - m.kredit) : (m.kredit - m.debit);
      bodyHtml += '<tr>' +
        '<td>' + escapeHtml(m.tgl) + '</td>' +
        '<td class="col-wrap"><span class="tag-src ' + (m.sumber === 'AJP' ? 'ajp' : '') + '">' + m.sumber + '</span> ' + escapeHtml(m.ket) + '</td>' +
        '<td class="num">' + (m.debit ? formatRupiah(m.debit) : '-') + '</td>' +
        '<td class="num">' + (m.kredit ? formatRupiah(m.kredit) : '-') + '</td>' +
        '<td class="num"><strong>' + formatRupiah(saldo) + '</strong></td>' +
      '</tr>';
    });
    if (!bodyHtml) {
      bodyHtml = '<tr><td colspan="5" class="empty-row">Tidak ada mutasi.</td></tr>';
    }
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML =
      '<div class="ledger-head">' +
        '<span class="ledger-title">' + escapeHtml(r.akun.kode + ' — ' + r.akun.nama) + '</span>' +
        '<span class="small-note">Normal: ' + r.akun.normal + '</span>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Debit</th><th class="num">Kredit</th><th class="num">Saldo</th></tr></thead>' +
        '<tbody>' + bodyHtml + '</tbody>' +
        '<tfoot><tr class="total-row"><td colspan="4">Saldo Akhir (' + r.akun.normal + ')</td><td class="num">' + formatRupiah(saldo) + '</td></tr></tfoot>' +
      '</table></div>';
    container.appendChild(card);
  });
}

function renderNeracaSaldo(data) {
  function fill(id, rows, keyD, keyK, totD, totK) {
    const tb = document.getElementById(id);
    if (!tb) return;
    const aktif = rows.filter(function (r) { return r[keyD] !== 0 || r[keyK] !== 0; });
    if (aktif.length === 0) {
      tb.innerHTML = '<tr><td colspan="4" class="empty-row">Belum ada saldo akun.</td></tr>';
      return;
    }
    let html = '';
    aktif.forEach(function (r) {
      html += '<tr><td>' + escapeHtml(r.akun.kode) + '</td><td class="col-wrap">' + escapeHtml(r.akun.nama) + '</td><td class="num">' + (r[keyD] ? formatRupiah(r[keyD]) : '-') + '</td><td class="num">' + (r[keyK] ? formatRupiah(r[keyK]) : '-') + '</td></tr>';
    });
    html += '<tr class="total-row"><td colspan="2">TOTAL</td><td class="num">' + formatRupiah(totD) + '</td><td class="num">' + formatRupiah(totK) + '</td></tr>';
    tb.innerHTML = html;
  }

  fill('ns-tbody', data.rows, 'nsD', 'nsK', data.totals.nsD, data.totals.nsK);
  fill('nsd-tbody', data.rows, 'nsdD', 'nsdK', data.totals.nsdD, data.totals.nsdK);
  document.getElementById('ns-debit').textContent = formatRupiah(data.totals.nsD);
  document.getElementById('ns-kredit').textContent = formatRupiah(data.totals.nsK);
  document.getElementById('nsd-debit').textContent = formatRupiah(data.totals.nsdD);
  document.getElementById('nsd-kredit').textContent = formatRupiah(data.totals.nsdK);

  const selNS = data.totals.nsD - data.totals.nsK;
  const selNSD = data.totals.nsdD - data.totals.nsdK;
  const banner = document.getElementById('ns-banner');
  if (selNS === 0 && selNSD === 0) {
    banner.className = 'balance-banner balanced';
    banner.textContent = 'Neraca Saldo & NS Disesuaikan: SEIMBANG (Selisih Rp0)';
  } else {
    banner.className = 'balance-banner unbalanced';
    banner.textContent = 'Tidak seimbang! NS: ' + formatRupiah(selNS) + ' | NSD: ' + formatRupiah(selNSD);
  }
}

function renderNeracaLajur(data) {
  const tbody = document.getElementById('lajur-tbody');
  const tfoot = document.getElementById('lajur-tfoot');
  if (!tbody || !tfoot) return;

  const aktif = data.rows.filter(function (r) {
    return r.nsD || r.nsK || r.ajpD || r.ajpK || r.nsdD || r.nsdK;
  });
  if (aktif.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="empty-row">Belum ada data Neraca Lajur.</td></tr>';
    tfoot.innerHTML = '';
    return;
  }
  function s(n) { return n ? formatRupiah(n) : '-'; }
  let body = '';
  aktif.forEach(function (r) {
    body += '<tr>' +
      '<td class="sticky-col-1">' + escapeHtml(r.akun.kode) + '</td>' +
      '<td class="sticky-col-2">' + escapeHtml(r.akun.nama) + '</td>' +
      '<td class="num">' + s(r.nsD) + '</td><td class="num">' + s(r.nsK) + '</td>' +
      '<td class="num">' + s(r.ajpD) + '</td><td class="num">' + s(r.ajpK) + '</td>' +
      '<td class="num">' + s(r.nsdD) + '</td><td class="num">' + s(r.nsdK) + '</td>' +
      '<td class="num">' + s(r.lrD) + '</td><td class="num">' + s(r.lrK) + '</td>' +
      '<td class="num">' + s(r.nrcD) + '</td><td class="num">' + s(r.nrcK) + '</td>' +
    '</tr>';
  });
  tbody.innerHTML = body;

  const t = data.totals;
  const laba = data.labaBersih;
  const lrBD = laba >= 0 ? laba : 0;
  const lrBK = laba < 0 ? -laba : 0;
  const nrBD = laba < 0 ? -laba : 0;
  const nrBK = laba >= 0 ? laba : 0;

  tfoot.innerHTML =
    '<tr class="sub-total-row">' +
      '<td class="sticky-col-1"></td><td class="sticky-col-2">Jumlah</td>' +
      '<td class="num">' + formatRupiah(t.nsD) + '</td><td class="num">' + formatRupiah(t.nsK) + '</td>' +
      '<td class="num">' + formatRupiah(t.ajpD) + '</td><td class="num">' + formatRupiah(t.ajpK) + '</td>' +
      '<td class="num">' + formatRupiah(t.nsdD) + '</td><td class="num">' + formatRupiah(t.nsdK) + '</td>' +
      '<td class="num">' + formatRupiah(t.lrD) + '</td><td class="num">' + formatRupiah(t.lrK) + '</td>' +
      '<td class="num">' + formatRupiah(t.nrcD) + '</td><td class="num">' + formatRupiah(t.nrcK) + '</td>' +
    '</tr>' +
    '<tr class="sub-total-row">' +
      '<td class="sticky-col-1"></td><td class="sticky-col-2">' + (laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih') + '</td>' +
      '<td colspan="6"></td>' +
      '<td class="num">' + s(lrBD) + '</td><td class="num">' + s(lrBK) + '</td>' +
      '<td class="num">' + s(nrBD) + '</td><td class="num">' + s(nrBK) + '</td>' +
    '</tr>' +
    '<tr class="total-row">' +
      '<td class="sticky-col-1"></td><td class="sticky-col-2">Total Akhir</td>' +
      '<td class="num">' + formatRupiah(t.nsD) + '</td><td class="num">' + formatRupiah(t.nsK) + '</td>' +
      '<td class="num">' + formatRupiah(t.ajpD) + '</td><td class="num">' + formatRupiah(t.ajpK) + '</td>' +
      '<td class="num">' + formatRupiah(t.nsdD) + '</td><td class="num">' + formatRupiah(t.nsdK) + '</td>' +
      '<td class="num">' + formatRupiah(t.lrD + lrBD) + '</td><td class="num">' + formatRupiah(t.lrK + lrBK) + '</td>' +
      '<td class="num">' + formatRupiah(t.nrcD + nrBD) + '</td><td class="num">' + formatRupiah(t.nrcK + nrBK) + '</td>' +
    '</tr>';
}

function renderJurnalPenutup(data) {
  const tb = document.getElementById('penutup-tbody');
  const tbNS = document.getElementById('nssp-tbody');
  if (!tb || !tbNS) return;

  const lines = [];
  // 1. Tutup Pendapatan ke Ikhtisar Laba Rugi
  if (data.posPendapatan.length > 0) {
    data.posPendapatan.forEach(function (r) {
      lines.push({ ket: 'D: ' + r.akun.kode + ' ' + r.akun.nama, d: r.netKredit, k: 0 });
    });
    lines.push({ ket: 'K: 3103 Ikhtisar Laba Rugi', d: 0, k: data.totalPendapatan, indent: true });
  }
  // 2. Tutup Beban ke Ikhtisar Laba Rugi
  if (data.posBeban.length > 0) {
    lines.push({ ket: 'D: 3103 Ikhtisar Laba Rugi', d: data.totalBeban, k: 0 });
    data.posBeban.forEach(function (r) {
      lines.push({ ket: 'K: ' + r.akun.kode + ' ' + r.akun.nama, d: 0, k: r.netDebit, indent: true });
    });
  }
  // 3. Tutup Ikhtisar Laba Rugi ke Modal Pemilik
  if (data.labaBersih > 0) {
    lines.push({ ket: 'D: 3103 Ikhtisar Laba Rugi (Laba)', d: data.labaBersih, k: 0 });
    lines.push({ ket: 'K: 3101 Modal Pemilik', d: 0, k: data.labaBersih, indent: true });
  } else if (data.labaBersih < 0) {
    lines.push({ ket: 'D: 3101 Modal Pemilik (Rugi)', d: -data.labaBersih, k: 0 });
    lines.push({ ket: 'K: 3103 Ikhtisar Laba Rugi', d: 0, k: -data.labaBersih, indent: true });
  }
  // 4. Tutup Prive ke Modal Pemilik
  if (data.prive > 0) {
    lines.push({ ket: 'D: 3101 Modal Pemilik (Tutup Prive)', d: data.prive, k: 0 });
    lines.push({ ket: 'K: 3102 Prive', d: 0, k: data.prive, indent: true });
  }

  if (lines.length === 0) {
    tb.innerHTML = '<tr><td colspan="3" class="empty-row">Belum ada akun nominal (Pendapatan, Beban, Prive) untuk ditutup.</td></tr>';
  } else {
    let tD = 0, tK = 0, html = '';
    lines.forEach(function (l) {
      tD += l.d; tK += l.k;
      html += '<tr><td class="col-wrap" style="' + (l.indent ? 'padding-left:18px;color:#475569;' : '') + '">' + escapeHtml(l.ket) + '</td><td class="num">' + (l.d ? formatRupiah(l.d) : '-') + '</td><td class="num">' + (l.k ? formatRupiah(l.k) : '-') + '</td></tr>';
    });
    html += '<tr class="total-row"><td>TOTAL PENUTUP</td><td class="num">' + formatRupiah(tD) + '</td><td class="num">' + formatRupiah(tK) + '</td></tr>';
    tb.innerHTML = html;
  }

  // Neraca Saldo Setelah Penutupan (hanya akun riil + Modal Akhir)
  const riil = data.rows.filter(function (r) {
    return (r.akun.kelompok === 'Aset' || r.akun.kelompok === 'Liabilitas') && (r.nsdD !== 0 || r.nsdK !== 0);
  });
  let nsHtml = '', sumD = 0, sumK = 0;
  riil.forEach(function (r) {
    sumD += r.nsdD; sumK += r.nsdK;
    nsHtml += '<tr><td>' + escapeHtml(r.akun.kode) + '</td><td class="col-wrap">' + escapeHtml(r.akun.nama) + '</td><td class="num">' + (r.nsdD ? formatRupiah(r.nsdD) : '-') + '</td><td class="num">' + (r.nsdK ? formatRupiah(r.nsdK) : '-') + '</td></tr>';
  });
  if (data.modalAkhir !== 0) {
    const md = data.modalAkhir < 0 ? -data.modalAkhir : 0;
    const mk = data.modalAkhir >= 0 ? data.modalAkhir : 0;
    sumD += md; sumK += mk;
    nsHtml += '<tr><td>3101</td><td class="col-wrap">Modal Pemilik (Akhir)</td><td class="num">' + (md ? formatRupiah(md) : '-') + '</td><td class="num">' + (mk ? formatRupiah(mk) : '-') + '</td></tr>';
  }
  if (!nsHtml) {
    tbNS.innerHTML = '<tr><td colspan="4" class="empty-row">Belum ada saldo akun riil.</td></tr>';
  } else {
    nsHtml += '<tr class="total-row"><td colspan="2">TOTAL</td><td class="num">' + formatRupiah(sumD) + '</td><td class="num">' + formatRupiah(sumK) + '</td></tr>';
    const rAkum = data.rows.find(function (r) { return r.akun.kode === '1202'; });
    if (rAkum && rAkum.netKredit > 0) {
      nsHtml += '<tr><td colspan="4" class="small-note">Catatan: Total NSSP lebih besar ' + formatRupiah(rAkum.netKredit) + ' daripada Total Aset di Neraca karena Akumulasi Penyusutan (1202) disajikan terpisah di sisi Kredit, sedangkan di Neraca mengurangi Peralatan (Nilai Buku).</td></tr>';
    }
    tbNS.innerHTML = nsHtml;
  }
}

function barisLap(label, nilai, kelas) {
  return '<div class="report-row ' + (kelas || '') + '"><span>' + label + '</span><span>' + formatRupiah(nilai) + '</span></div>';
}

function updatePrintHeader() {
  const t = document.getElementById('print-title');
  const s = document.getElementById('print-subtitle');
  if (t) t.textContent = state.businessName || 'AKUNTANSI AI';
  if (s) s.textContent = 'Laporan Keuangan • Periode: ' + namaBulanIndo(state.activePeriod);
}

function renderLaporan(data) {
  updatePrintHeader();
  const elLR = document.getElementById('lap-lr');
  const elEk = document.getElementById('lap-ekuitas');
  const elNrc = document.getElementById('lap-neraca');
  const elAK = document.getElementById('lap-aruskas');
  if (!elLR || !elEk || !elNrc || !elAK) return;

  // 1. Laba Rugi
  let hLR = '<p class="report-section-title">Pendapatan</p>';
  if (data.posPendapatan.length === 0) hLR += '<div class="report-row indent"><span>Belum ada pendapatan</span><span>Rp0</span></div>';
  else data.posPendapatan.forEach(function (r) { hLR += barisLap(escapeHtml(r.akun.nama), r.netKredit, 'indent'); });
  hLR += barisLap('Total Pendapatan', data.totalPendapatan, 'strong');

  hLR += '<p class="report-section-title">Beban-beban</p>';
  if (data.posBeban.length === 0) hLR += '<div class="report-row indent"><span>Belum ada beban</span><span>Rp0</span></div>';
  else data.posBeban.forEach(function (r) { hLR += barisLap(escapeHtml(r.akun.nama), r.netDebit, 'indent'); });
  hLR += barisLap('Total Beban', data.totalBeban, 'strong');
  hLR += barisLap(data.labaBersih >= 0 ? 'Laba Bersih' : 'Rugi Bersih', data.labaBersih, 'grand');
  if (data.totalPendapatan > 0) {
    const margin = ((data.labaBersih / data.totalPendapatan) * 100).toFixed(1).replace('.', ',');
    hLR += '<div class="small-note" style="text-align:right;margin-top:4px;">Margin Laba Bersih: ' + margin + '%</div>';
  }
  elLR.innerHTML = hLR;

  // 2. Perubahan Modal
  let hEk = barisLap('Modal Awal Periode', data.modalAwalPeriode);
  if (data.currSetoranModal !== 0) hEk += barisLap('Tambahan / Penyesuaian Setoran Modal', data.currSetoranModal, 'indent');
  hEk += barisLap(data.labaBersih >= 0 ? 'Ditambah: Laba Bersih' : 'Dikurangi: Rugi Bersih', data.labaBersih, 'indent');
  hEk += barisLap('Dikurangi: Prive Pemilik (3102)', -data.prive, 'indent');
  hEk += barisLap('Modal Akhir', data.modalAkhir, 'grand');
  elEk.innerHTML = hEk;

  // 3. Posisi Keuangan (Neraca)
  let hNrc = '<p class="report-section-title">Aset</p><div class="small-note">Aset Lancar</div>';
  if (data.asetLancar.length === 0) hNrc += '<div class="report-row indent"><span>Belum ada aset lancar</span><span>Rp0</span></div>';
  else data.asetLancar.forEach(function (r) { hNrc += barisLap(escapeHtml(r.akun.nama), r.netDebit, 'indent'); });
  hNrc += barisLap('Total Aset Lancar', data.totalAsetLancar, 'strong');

  hNrc += '<div class="small-note" style="margin-top:6px;">Aset Tetap (Nilai Buku)</div>';
  if (data.asetTetap.length === 0) hNrc += '<div class="report-row indent"><span>Belum ada aset tetap</span><span>Rp0</span></div>';
  else data.asetTetap.forEach(function (r) { hNrc += barisLap(escapeHtml(r.akun.nama), r.netDebit, 'indent'); });
  hNrc += barisLap('Nilai Buku Aset Tetap', data.nilaiBukuTetap, 'strong');
  hNrc += barisLap('TOTAL ASET', data.totalAset, 'grand');

  hNrc += '<p class="report-section-title" style="margin-top:12px;">Liabilitas &amp; Ekuitas</p>';
  if (data.posLiabilitasPendek.length === 0 && data.posLiabilitasPanjang.length === 0) {
    hNrc += '<div class="report-row indent"><span>Belum ada liabilitas</span><span>Rp0</span></div>';
  } else {
    data.posLiabilitasPendek.forEach(function (r) { hNrc += barisLap(escapeHtml(r.akun.nama), r.netKredit, 'indent'); });
    data.posLiabilitasPanjang.forEach(function (r) { hNrc += barisLap(escapeHtml(r.akun.nama) + ' (Jk. Panjang)', r.netKredit, 'indent'); });
  }
  hNrc += barisLap('Total Liabilitas', data.totalLiabilitas, 'strong');
  hNrc += barisLap('Modal Akhir (dari Perubahan Modal)', data.modalAkhir, 'indent');
  hNrc += barisLap('TOTAL LIABILITAS + EKUITAS', data.totalPasiva, 'grand');
  elNrc.innerHTML = hNrc;

  // 4. Arus Kas
  let hAK = '<p class="report-section-title">Aktivitas Operasi</p>';
  if (data.detailOperasi.length === 0) hAK += '<div class="report-row indent"><span>Tidak ada arus kas operasi</span><span>Rp0</span></div>';
  else data.detailOperasi.forEach(function (it) { hAK += barisLap(escapeHtml(it.ket), it.nilai, 'indent'); });
  hAK += barisLap('Kas Bersih Aktivitas Operasi', data.arusOperasi, 'strong');

  hAK += '<p class="report-section-title">Aktivitas Investasi</p>';
  if (data.detailInvestasi.length === 0) hAK += '<div class="report-row indent"><span>Tidak ada arus kas investasi</span><span>Rp0</span></div>';
  else data.detailInvestasi.forEach(function (it) { hAK += barisLap(escapeHtml(it.ket), it.nilai, 'indent'); });
  hAK += barisLap('Kas Bersih Aktivitas Investasi', data.arusInvestasi, 'strong');

  hAK += '<p class="report-section-title">Aktivitas Pendanaan</p>';
  if (data.detailPendanaan.length === 0) hAK += '<div class="report-row indent"><span>Tidak ada arus kas pendanaan</span><span>Rp0</span></div>';
  else data.detailPendanaan.forEach(function (it) { hAK += barisLap(escapeHtml(it.ket), it.nilai, 'indent'); });
  hAK += barisLap('Kas Bersih Aktivitas Pendanaan', data.arusPendanaan, 'strong');

  hAK += barisLap('Kenaikan (Penurunan) Bersih Kas', data.kenaikanKas, 'strong');
  if (data.priorKas !== 0) hAK += barisLap('Saldo Kas Awal Periode', data.priorKas, 'indent');
  hAK += barisLap('Saldo Kas Akhir (Cocok dgn Neraca)', data.kasAkhirArus, 'grand');
  elAK.innerHTML = hAK;

  const banner = document.getElementById('lap-status-banner');
  const cocokKas = data.kasAkhirArus === data.kasNeraca;
  if (data.selisihNeraca === 0 && cocokKas) {
    banner.className = 'balance-banner balanced';
    banner.textContent = 'Uji Akurasi: SEIMBANG (Aset = L + E, Kas Arus Kas = Kas Neraca)';
  } else {
    const masalah = [];
    if (data.selisihNeraca !== 0) masalah.push('Selisih Neraca ' + formatRupiah(data.selisihNeraca));
    if (!cocokKas) masalah.push('Selisih Arus Kas vs Neraca ' + formatRupiah(data.kasAkhirArus - data.kasNeraca));
    banner.className = 'balance-banner unbalanced';
    banner.textContent = 'Perlu dicek: ' + masalah.join(' • ');
  }
}

// ===== 11. BELAJAR: MATERI, MENTOR KUIS OFFLINE, CHECKLIST =====
function renderMateri() {
  const wadah = document.getElementById('materi-list');
  if (!wadah) return;
  wadah.innerHTML = '';
  DAFTAR_MATERI.forEach(function (m) {
    const done = state.materiSelesai.includes(m.id);
    const card = document.createElement('div');
    card.className = 'card materi-card' + (done ? ' done' : '');
    card.innerHTML =
      '<div class="materi-title">' + escapeHtml(m.judul) + '</div>' +
      '<p class="materi-body">' + escapeHtml(m.isi) + '</p>' +
      '<div class="materi-example">' + escapeHtml(m.contoh) + '</div>' +
      '<button type="button" class="' + (done ? 'btn-secondary' : 'btn-primary') + '" onclick="toggleMateri(\'' + m.id + '\')">' +
        (done ? '✓ Sudah Paham' : 'Tandai Selesai') +
      '</button>';
    wadah.appendChild(card);
  });
}

function toggleMateri(id) {
  if (state.materiSelesai.includes(id)) {
    state.materiSelesai = state.materiSelesai.filter(function (x) { return x !== id; });
  } else {
    state.materiSelesai.push(id);
  }
  simpanState();
  renderMateri();
  renderDashboard(hitungSiklus());
}

function renderQuiz() {
  const wadah = document.getElementById('quiz-list');
  if (!wadah) return;
  let benar = 0, dijawab = 0;
  const salahModul = {};

  wadah.innerHTML = '';
  BANK_SOAL.forEach(function (q, idx) {
    const pilih = state.quizAnswers[q.id];
    const sudah = pilih !== undefined;
    const isOk = sudah && pilih === q.jawab;
    if (sudah) {
      dijawab++;
      if (isOk) benar++;
      else salahModul[q.modul] = true;
    }

    let optHtml = '';
    q.opsi.forEach(function (teks, oi) {
      let cls = 'quiz-opt';
      if (sudah) {
        if (oi === q.jawab) cls += ' selected-ok';
        else if (oi === pilih && !isOk) cls += ' selected-bad';
      }
      optHtml += '<button type="button" class="' + cls + '" onclick="jawabQuiz(\'' + q.id + '\',' + oi + ')">' +
        String.fromCharCode(65 + oi) + '. ' + escapeHtml(teks) +
      '</button>';
    });

    const card = document.createElement('div');
    card.className = 'card quiz-card ' + (sudah ? (isOk ? 'correct' : 'wrong') : '');
    card.innerHTML =
      '<div class="quiz-meta">Soal ' + (idx + 1) + ' • Level ' + q.level + '</div>' +
      '<div class="quiz-q">' + escapeHtml(q.q) + '</div>' +
      optHtml +
      (sudah ? '<div class="quiz-feedback ' + (isOk ? 'ok' : 'bad') + '"><strong>' + (isOk ? 'Benar! ' : 'Belum tepat. ') + '</strong>' + escapeHtml(q.bahas) + '</div>' : '');
    wadah.appendChild(card);
  });

  document.getElementById('quiz-score-text').textContent = benar + ' / ' + BANK_SOAL.length + ' benar';
  const recoEl = document.getElementById('quiz-reco-text');
  const keys = Object.keys(salahModul);
  if (dijawab === 0) recoEl.textContent = 'Mulai dari Level Dasar';
  else if (keys.length === 0 && dijawab === BANK_SOAL.length) recoEl.textContent = 'Sempurna! Siap praktik kerja';
  else if (keys.length > 0) recoEl.textContent = 'Ulangi ' + keys.map(function (k) { return 'Modul ' + k.slice(1); }).join(', ');
  else recoEl.textContent = 'Lanjutkan sisa ' + (BANK_SOAL.length - dijawab) + ' soal';
}

function jawabQuiz(qId, optIdx) {
  state.quizAnswers[qId] = optIdx;
  simpanState();
  renderQuiz();
  renderDashboard(hitungSiklus());
}

function konfirmasiResetQuiz() {
  bukaModalKonfirmasi({
    title: 'Ulangi Semua Soal Latihan?',
    message: 'Semua jawaban kuis yang sudah dipilih akan dikosongkan agar Anda bisa berlatih ulang dari awal.',
    confirmText: 'Ulangi',
    danger: true,
    onConfirm: function () {
      state.quizAnswers = {};
      simpanState('Latihan direset.');
      renderQuiz();
      renderDashboard(hitungSiklus());
    }
  });
}

function renderChecklist() {
  const wadah = document.getElementById('checklist-list');
  if (!wadah) return;
  wadah.innerHTML = '';
  CHECKLIST_KERJA.forEach(function (c) {
    const cek = state.checklistDone.includes(c.id);
    const label = document.createElement('label');
    label.className = 'check-item';
    label.innerHTML = '<input type="checkbox"' + (cek ? ' checked' : '') + ' onchange="toggleChecklist(\'' + c.id + '\')" /><span>' + escapeHtml(c.teks) + '</span>';
    wadah.appendChild(label);
  });
}

function toggleChecklist(id) {
  if (state.checklistDone.includes(id)) {
    state.checklistDone = state.checklistDone.filter(function (x) { return x !== id; });
  } else {
    state.checklistDone.push(id);
  }
  simpanState();
}

// ===== 12. KASUS UJI 5 TRANSAKSI & STUDI KASUS RINI BAKEHOUSE =====
function konfirmasiMuatKasus(jenis) {
  const nama = jenis === 'uji5' ? 'Kasus Uji 5 Transaksi (Usaha Jasa)' : 'Studi Kasus Rini Bakehouse (1 Bulan)';
  const pesan = state.entries.length > 0
    ? 'Data transaksi saat ini akan diganti dengan ' + nama + '. Lanjutkan? (Anda bisa backup JSON dulu di menu Belajar → Data.)'
    : 'Muat ' + nama + ' ke dalam aplikasi?';
  bukaModalKonfirmasi({
    title: 'Muat Contoh Kasus',
    message: pesan,
    confirmText: 'Muat Kasus',
    onConfirm: function () { muatKasus(jenis); }
  });
}

function muatKasus(jenis) {
  state.lockedPeriods = [];
  if (jenis === 'uji5') {
    state.businessName = 'Usaha Jasa Mandiri (Uji 5 Transaksi)';
    state.activePeriod = '2026-12';
    state.seqJU = 6;
    state.seqAJP = 1;
    state.entries = [
      { id: buatId('ju'), ref: 'JU-001', sumber: 'JU', tgl: '2026-12-01', ket: 'Pemilik menyetorkan modal secara tunai', arus: 'pendanaan', lines: [{ kode: '1101', debit: 15000000, kredit: 0 }, { kode: '3101', debit: 0, kredit: 15000000 }] },
      { id: buatId('ju'), ref: 'JU-002', sumber: 'JU', tgl: '2026-12-02', ket: 'Membeli perlengkapan secara tunai', arus: 'operasi', lines: [{ kode: '1103', debit: 2000000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 2000000 }] },
      { id: buatId('ju'), ref: 'JU-003', sumber: 'JU', tgl: '2026-12-03', ket: 'Membayar sewa periode berjalan', arus: 'operasi', lines: [{ kode: '5105', debit: 1000000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 1000000 }] },
      { id: buatId('ju'), ref: 'JU-004', sumber: 'JU', tgl: '2026-12-04', ket: 'Menerima pendapatan jasa secara tunai', arus: 'operasi', lines: [{ kode: '1101', debit: 3000000, kredit: 0 }, { kode: '4102', debit: 0, kredit: 3000000 }] },
      { id: buatId('ju'), ref: 'JU-005', sumber: 'JU', tgl: '2026-12-05', ket: 'Membayar beban listrik', arus: 'operasi', lines: [{ kode: '5102', debit: 300000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 300000 }] }
    ];
    simpanState('Kasus Uji 5 Transaksi dimuat. Cek Laporan → Kas Rp14.700.000 & Laba Rp1.700.000.');
  } else {
    state.businessName = 'Rini Bakehouse';
    state.activePeriod = '2026-12';
    state.seqJU = 13;
    state.seqAJP = 5;
    state.entries = [
      { id: buatId('ju'), ref: 'JU-001', sumber: 'JU', tgl: '2026-12-01', ket: 'Setoran modal awal Rini Bakehouse', arus: 'pendanaan', lines: [{ kode: '1101', debit: 5000000, kredit: 0 }, { kode: '3101', debit: 0, kredit: 5000000 }] },
      { id: buatId('ju'), ref: 'JU-002', sumber: 'JU', tgl: '2026-12-02', ket: 'Bayar sewa tempat usaha untuk 2 bulan', arus: 'operasi', lines: [{ kode: '1104', debit: 1200000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 1200000 }] },
      { id: buatId('ju'), ref: 'JU-003', sumber: 'JU', tgl: '2026-12-03', ket: 'Beli etalase & kompor (kas Rp2 jt, kredit Rp1 jt)', arus: 'investasi', lines: [{ kode: '1201', debit: 3000000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 2000000 }, { kode: '2101', debit: 0, kredit: 1000000 }] },
      { id: buatId('ju'), ref: 'JU-004', sumber: 'JU', tgl: '2026-12-05', ket: 'Beli kemasan dan perlengkapan dapur tunai', arus: 'operasi', lines: [{ kode: '1103', debit: 600000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 600000 }] },
      { id: buatId('ju'), ref: 'JU-005', sumber: 'JU', tgl: '2026-12-10', ket: 'Beli bahan baku martabak lipat mini tunai', arus: 'operasi', lines: [{ kode: '5101', debit: 900000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 900000 }] },
      { id: buatId('ju'), ref: 'JU-006', sumber: 'JU', tgl: '2026-12-14', ket: 'Penjualan martabak lipat mini tunai', arus: 'operasi', lines: [{ kode: '1101', debit: 2400000, kredit: 0 }, { kode: '4101', debit: 0, kredit: 2400000 }] },
      { id: buatId('ju'), ref: 'JU-007', sumber: 'JU', tgl: '2026-12-18', ket: 'Penjualan pesanan snack box (belum dibayar)', arus: 'auto', lines: [{ kode: '1102', debit: 800000, kredit: 0 }, { kode: '4101', debit: 0, kredit: 800000 }] },
      { id: buatId('ju'), ref: 'JU-008', sumber: 'JU', tgl: '2026-12-20', ket: 'Terima uang muka (DP) pesanan catering', arus: 'operasi', lines: [{ kode: '1101', debit: 500000, kredit: 0 }, { kode: '2103', debit: 0, kredit: 500000 }] },
      { id: buatId('ju'), ref: 'JU-009', sumber: 'JU', tgl: '2026-12-22', ket: 'Terima pelunasan sebagian piutang pesanan', arus: 'operasi', lines: [{ kode: '1101', debit: 500000, kredit: 0 }, { kode: '1102', debit: 0, kredit: 500000 }] },
      { id: buatId('ju'), ref: 'JU-010', sumber: 'JU', tgl: '2026-12-24', ket: 'Bayar sebagian utang etalase', arus: 'investasi', lines: [{ kode: '2101', debit: 400000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 400000 }] },
      { id: buatId('ju'), ref: 'JU-011', sumber: 'JU', tgl: '2026-12-26', ket: 'Bayar listrik dan air bulanan', arus: 'operasi', lines: [{ kode: '5102', debit: 250000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 250000 }] },
      { id: buatId('ju'), ref: 'JU-012', sumber: 'JU', tgl: '2026-12-28', ket: 'Pengambilan kas pribadi pemilik (Prive)', arus: 'pendanaan', lines: [{ kode: '3102', debit: 300000, kredit: 0 }, { kode: '1101', debit: 0, kredit: 300000 }] },
      { id: buatId('ajp'), ref: 'AJP-001', sumber: 'AJP', tgl: '2026-12-31', ket: 'Pemakaian perlengkapan kemasan Desember', arus: 'auto', lines: [{ kode: '5104', debit: 350000, kredit: 0 }, { kode: '1103', debit: 0, kredit: 350000 }] },
      { id: buatId('ajp'), ref: 'AJP-002', sumber: 'AJP', tgl: '2026-12-31', ket: 'Beban sewa 1 bulan yang sudah terpakai', arus: 'auto', lines: [{ kode: '5105', debit: 600000, kredit: 0 }, { kode: '1104', debit: 0, kredit: 600000 }] },
      { id: buatId('ajp'), ref: 'AJP-003', sumber: 'AJP', tgl: '2026-12-31', ket: 'Penyusutan peralatan bulan Desember', arus: 'auto', lines: [{ kode: '5107', debit: 100000, kredit: 0 }, { kode: '1202', debit: 0, kredit: 100000 }] },
      { id: buatId('ajp'), ref: 'AJP-004', sumber: 'AJP', tgl: '2026-12-31', ket: 'Gaji karyawan bantu belum dibayar', arus: 'auto', lines: [{ kode: '5106', debit: 400000, kredit: 0 }, { kode: '2102', debit: 0, kredit: 400000 }] }
    ];
    simpanState('Studi kasus Rini Bakehouse (termasuk Jurnal Majemuk) dimuat.');
  }
  renderSemua();
}

// ===== 13. BACKUP, RESTORE TERVALIDASI, EKSPOR CSV, CETAK PDF =====
function buatPayloadBackup() {
  return {
    format: 'AKUNTANSI_AI_V2',
    aplikasi: 'AKUNTANSI AI – STIE MAKASSAR',
    pembuat: 'Muh Ikram (26510002)',
    tanggalEkspor: new Date().toISOString(),
    data: state
  };
}

function unduhFile(namaFile, isi, tipeMime) {
  try {
    const blob = new Blob([isi], { type: tipeMime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    return true;
  } catch (err) {
    return false;
  }
}

function eksporJSON() {
  const isi = JSON.stringify(buatPayloadBackup(), null, 2);
  const tgl = tanggalLokalSekarang();
  state.lastBackupAt = new Date().toISOString();
  simpanState();
  const ok = unduhFile('backup-akuntansi-ai-' + tgl + '.json', isi, 'application/json;charset=utf-8;');
  showToast(ok ? 'File backup diunduh. Jika di TrebEdit tidak muncul, gunakan Salin Teks JSON.' : 'Gunakan tombol Salin Teks JSON.', ok ? 'ok' : 'warn');
}

function salinBackupTeks() {
  const isi = JSON.stringify(buatPayloadBackup());
  state.lastBackupAt = new Date().toISOString();
  simpanState();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(isi).then(function () {
      showToast('Teks backup JSON disalin! Tempel ke Catatan/Drive Anda.', 'ok');
    }).catch(function () {
      tampilkanModalTeksBackup(isi);
    });
  } else {
    tampilkanModalTeksBackup(isi);
  }
}

function tampilkanModalTeksBackup(isi) {
  bukaModalKonfirmasi({
    title: 'Salin Manual Teks Backup JSON',
    message: 'Tekan tahan kotak di bawah → Pilih Semua → Salin, lalu simpan di Catatan atau WhatsApp pribadi Anda.',
    extraHtml: '<textarea readonly style="width:100%;min-height:140px;font-family:monospace;font-size:0.75rem;padding:8px;border:1px solid #cbd5e1;border-radius:8px;">' + escapeHtml(isi) + '</textarea>',
    confirmText: 'Tutup',
    hideCancel: true
  });
}

function validasiPayloadBackup(obj) {
  if (!obj || typeof obj !== 'object') return { ok: false, err: 'Format JSON tidak dikenali.' };
  const d = obj.format === 'AKUNTANSI_AI_V2' ? obj.data : obj;
  if (!d || typeof d !== 'object') return { ok: false, err: 'Bagian data backup tidak ditemukan.' };
  const validKel = ['Aset', 'Liabilitas', 'Ekuitas', 'Pendapatan', 'Beban'];
  const validNorm = ['Debit', 'Kredit'];
  const rawCoa = Array.isArray(d.coa) && d.coa.length > 0 ? d.coa : DEFAULT_COA;
  const coa = [];
  const kodeSet = new Set();
  for (let c = 0; c < rawCoa.length; c++) {
    const ac = rawCoa[c];
    const kd = String((ac && ac.kode) || '');
    if (!/^\d{4}$/.test(kd) || kodeSet.has(kd) || !validKel.includes(ac.kelompok) || !validNorm.includes(ac.normal)) {
      return { ok: false, err: 'Daftar Akun (COA) pada backup tidak valid atau duplikat: ' + kd };
    }
    kodeSet.add(kd);
    coa.push({
      kode: kd,
      nama: String(ac.nama || 'Akun ' + kd).trim(),
      kelompok: ac.kelompok,
      sub: String(ac.sub || (ac.kelompok === 'Aset' ? 'Lancar' : 'Usaha')),
      normal: ac.normal,
      inti: Boolean(ac.inti) || ['1101','3101','3102','3103'].includes(kd)
    });
  }
  const seenIds = new Set();

  // Dukung impor dari backup v1 maupun v2
  const entries = [];
  if (Array.isArray(d.entries)) {
    for (let i = 0; i < d.entries.length; i++) {
      const e = d.entries[i];
      if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.tgl || '')) || !Array.isArray(e.lines) || e.lines.length < 2) {
        return { ok: false, err: 'Transaksi ke-' + (i + 1) + ' rusak atau tidak lengkap.' };
      }
      let sumD = 0, sumK = 0;
      const cleanLines = [];
      for (let j = 0; j < e.lines.length; j++) {
        const l = e.lines[j];
        const kd = String(l.kode || '');
        const vd = Number(l.debit) || 0;
        const vk = Number(l.kredit) || 0;
        if (!kodeSet.has(kd)) return { ok: false, err: 'Transaksi ke-' + (i + 1) + ' memakai kode akun tidak dikenal: ' + kd };
        if (!Number.isSafeInteger(vd) || !Number.isSafeInteger(vk) || vd < 0 || vk < 0) {
          return { ok: false, err: 'Transaksi ke-' + (i + 1) + ' memiliki nominal tidak valid (harus bulat ≥ 0).' };
        }
        sumD += vd; sumK += vk;
        cleanLines.push({ kode: kd, debit: vd, kredit: vk });
      }
      if (sumD <= 0 || sumD !== sumK) {
        return { ok: false, err: 'Transaksi ' + (e.ref || i + 1) + ' tidak seimbang (Debit ≠ Kredit).' };
      }
      let eid = String(e.id || buatId('imp'));
      if (seenIds.has(eid)) eid = buatId('imp');
      seenIds.add(eid);
      entries.push({
        id: eid,
        ref: String(e.ref || 'IMP-' + (i + 1)),
        sumber: e.sumber === 'AJP' ? 'AJP' : 'JU',
        tgl: String(e.tgl),
        ket: String(e.ket || 'Transaksi impor').trim(),
        arus: ['auto','operasi','investasi','pendanaan'].includes(e.arus) ? e.arus : 'auto',
        lines: cleanLines
      });
    }
  } else if (Array.isArray(d.daftarJurnal) || Array.isArray(d.daftarPenyesuaian)) {
    let seqJ = 1, seqA = 1;
    (d.daftarJurnal || []).forEach(function (item) {
      const e = normalisasiEntryLama(item, 'JU', seqJ++);
      if (e) entries.push(e);
    });
    (d.daftarPenyesuaian || []).forEach(function (item) {
      const e = normalisasiEntryLama(item, 'AJP', seqA++);
      if (e) entries.push(e);
    });
  } else {
    return { ok: false, err: 'Tidak ditemukan daftar transaksi pada file backup.' };
  }

  return {
    ok: true,
    rawData: d,
    coa: coa,
    entries: entries
  };
}

function terapkanRestore(textRaw) {
  let obj;
  try {
    obj = JSON.parse(textRaw);
  } catch (e) {
    showToast('Teks/file JSON tidak valid.', 'err');
    return;
  }
  const cek = validasiPayloadBackup(obj);
  if (!cek.ok) {
    bukaModalKonfirmasi({ title: 'Backup Ditolak', message: cek.err, confirmText: 'OK', hideCancel: true });
    return;
  }
  bukaModalKonfirmasi({
    title: 'Konfirmasi Pemulihan Backup',
    message: 'Backup valid!\n• Akun (COA): ' + cek.coa.length + '\n• Transaksi (JU + AJP): ' + cek.entries.length + '\n\nData saat ini akan diganti dengan backup tersebut. Lanjutkan?',
    confirmText: 'Pulihkan Data',
    onConfirm: function () {
      const d = cek.rawData;
      state = Object.assign(buatStateAwal(), {
        businessName: String(d.businessName || state.businessName),
        activePeriod: 'SEMUA',
        customPeriods: Array.isArray(d.customPeriods) ? d.customPeriods : [],
        lockedPeriods: Array.isArray(d.lockedPeriods) ? d.lockedPeriods : [],
        coa: cek.coa,
        entries: cek.entries,
        simulator: Array.isArray(d.simulator) ? d.simulator : [],
        materiSelesai: Array.isArray(d.materiSelesai) ? d.materiSelesai : [],
        quizAnswers: (d.quizAnswers && typeof d.quizAnswers === 'object') ? d.quizAnswers : {},
        checklistDone: Array.isArray(d.checklistDone) ? d.checklistDone : [],
        seqJU: Number(d.seqJU) || (cek.entries.filter(function (e) { return e.sumber === 'JU'; }).length + 1),
        seqAJP: Number(d.seqAJP) || (cek.entries.filter(function (e) { return e.sumber === 'AJP'; }).length + 1),
        lastBackupAt: new Date().toISOString()
      });
      DEFAULT_COA.forEach(function (def) {
        if (!state.coa.some(function (c) { return c.kode === def.kode; })) state.coa.push(Object.assign({}, def));
      });
      state.coa.sort(function (a, b) { return a.kode.localeCompare(b.kode); });
      document.getElementById('paste-json').value = '';
      simpanState('Backup berhasil dipulihkan!');
      renderSemua();
    }
  });
}

function imporFileJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Ukuran file terlalu besar (maks 5 MB).', 'err');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    terapkanRestore(String(e.target.result || ''));
    event.target.value = '';
  };
  reader.readAsText(file);
}

function imporTeksJSON() {
  const teks = (document.getElementById('paste-json').value || '').trim();
  if (!teks) {
    showToast('Tempel teks JSON terlebih dahulu.', 'warn');
    return;
  }
  terapkanRestore(teks);
}

function eksporCSVJurnal() {
  let csv = '\uFEFFRef,Sumber,Tanggal,Keterangan,Kode_Akun,Nama_Akun,Debit_Rp,Kredit_Rp,Kategori_ArusKas\n';
  state.entries.slice().sort(function (a, b) { return a.tgl.localeCompare(b.tgl) || a.ref.localeCompare(b.ref); }).forEach(function (e) {
    e.lines.forEach(function (l) {
      const a = cariAkun(l.kode);
      csv += [
        sanitizeCsvCell(e.ref), sanitizeCsvCell(e.sumber), sanitizeCsvCell(e.tgl),
        sanitizeCsvCell(e.ket), sanitizeCsvCell(a.kode), sanitizeCsvCell(a.nama),
        l.debit, l.kredit, sanitizeCsvCell(e.arus || 'auto')
      ].join(',') + '\n';
    });
  });
  const ok = unduhFile('jurnal-' + tanggalLokalSekarang() + '.csv', csv, 'text/csv;charset=utf-8;');
  showToast(ok ? 'CSV Jurnal diunduh (bisa dibuka di Excel / WPS).' : 'Gagal mengunduh di WebView ini.', ok ? 'ok' : 'warn');
}

function eksporCSVLaporan() {
  const data = hitungSiklus();
  let csv = '\uFEFFBagian,Pos_Akun,Nilai_Rp\n';
  csv += [sanitizeCsvCell('INFO'), sanitizeCsvCell(state.businessName + ' - ' + namaBulanIndo(state.activePeriod)), 0].join(',') + '\n';
  data.posPendapatan.forEach(function (r) { csv += ['LABA RUGI - Pendapatan', sanitizeCsvCell(r.akun.nama), r.netKredit].join(',') + '\n'; });
  data.posBeban.forEach(function (r) { csv += ['LABA RUGI - Beban', sanitizeCsvCell(r.akun.nama), r.netDebit].join(',') + '\n'; });
  csv += ['LABA RUGI', sanitizeCsvCell('Laba / Rugi Bersih'), data.labaBersih].join(',') + '\n';
  csv += ['PERUBAHAN MODAL', sanitizeCsvCell('Modal Awal'), data.modalAwalPeriode].join(',') + '\n';
  csv += ['PERUBAHAN MODAL', sanitizeCsvCell('Setoran / Penyesuaian Modal'), data.currSetoranModal].join(',') + '\n';
  csv += ['PERUBAHAN MODAL', sanitizeCsvCell('Laba / Rugi Bersih'), data.labaBersih].join(',') + '\n';
  csv += ['PERUBAHAN MODAL', sanitizeCsvCell('Prive'), -data.prive].join(',') + '\n';
  csv += ['PERUBAHAN MODAL', sanitizeCsvCell('Modal Akhir'), data.modalAkhir].join(',') + '\n';
  data.asetLancar.forEach(function (r) { csv += ['NERACA - Aset Lancar', sanitizeCsvCell(r.akun.nama), r.netDebit].join(',') + '\n'; });
  data.asetTetap.forEach(function (r) { csv += ['NERACA - Aset Tetap', sanitizeCsvCell(r.akun.nama), r.netDebit].join(',') + '\n'; });
  csv += ['NERACA', sanitizeCsvCell('Total Aset'), data.totalAset].join(',') + '\n';
  csv += ['NERACA', sanitizeCsvCell('Total Liabilitas'), data.totalLiabilitas].join(',') + '\n';
  csv += ['NERACA', sanitizeCsvCell('Total Liabilitas + Ekuitas'), data.totalPasiva].join(',') + '\n';
  csv += ['ARUS KAS', sanitizeCsvCell('Operasi'), data.arusOperasi].join(',') + '\n';
  csv += ['ARUS KAS', sanitizeCsvCell('Investasi'), data.arusInvestasi].join(',') + '\n';
  csv += ['ARUS KAS', sanitizeCsvCell('Pendanaan'), data.arusPendanaan].join(',') + '\n';
  csv += ['ARUS KAS', sanitizeCsvCell('Saldo Kas Akhir'), data.kasAkhirArus].join(',') + '\n';

  const ok = unduhFile('laporan-' + tanggalLokalSekarang() + '.csv', csv, 'text/csv;charset=utf-8;');
  showToast(ok ? 'CSV Ringkasan Laporan diunduh.' : 'Gagal mengunduh di WebView ini.', ok ? 'ok' : 'warn');
}

function cetakLaporan() {
  updatePrintHeader();
  try {
    window.print();
    showToast('Jika layar cetak tidak muncul di TrebEdit, buka index.html lewat Google Chrome.', 'warn');
  } catch (e) {
    showToast('Buka index.html melalui Google Chrome untuk menyimpan PDF.', 'warn');
  }
}

function konfirmasiResetSemua() {
  bukaModalKonfirmasi({
    title: 'Reset Seluruh Data?',
    message: 'PERINGATAN: Semua transaksi, akun kustom, progres materi, kuis, dan kunci periode akan dihapus permanen. Pastikan Anda sudah backup JSON!',
    confirmText: 'Ya, Reset Semua',
    danger: true,
    onConfirm: function () {
      state = buatStateAwal();
      batalEdit();
      simpanState('Seluruh data aplikasi dikosongkan.');
      renderSemua();
    }
  });
}

// ===== 14. RENDER UTAMA & INISIALISASI =====
function renderSemua() {
  renderContextBar();
  renderDropdownAkun();
  renderCOA();
  const data = hitungSiklus();
  renderDashboard(data);
  renderRiwayat();
  renderPersamaanOtomatis(data);
  renderSimulasi();
  renderBukuBesar();
  renderNeracaSaldo(data);
  renderNeracaLajur(data);
  renderJurnalPenutup(data);
  renderLaporan(data);
  renderMateri();
  renderQuiz();
  renderChecklist();
  updateInfoSimpan();
}

window.addEventListener('DOMContentLoaded', function () {
  muatState();
  sesuaikanSubKelompok();
  document.getElementById('entry-tgl').value = tanggalLokalSekarang();
  renderSemua();

  try {
    const lp = localStorage.getItem('akuntansi_ai_last_page');
    if (lp && document.getElementById(lp)) pindahHalaman(lp);
    ['catat','siklus','belajar'].forEach(function (g) {
      const ls = localStorage.getItem('akuntansi_ai_last_sub_' + g);
      if (ls && document.getElementById(ls)) pindahSubtab(g, ls);
    });
  } catch (e) {}
});
