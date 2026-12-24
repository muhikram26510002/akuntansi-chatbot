(() => {
  const PROGRESS_KEY = 's3rvox_uas_progress_v2';

  // ==================== 1. PERPUSTAKAAN 3 BUKU LENGKAP ====================
  const BOOKS = [
    {
      id: 'b1',
      badge: 'MATERI UTAMA UAS',
      title: 'Buku 1 — Siklus Akuntansi Perusahaan Dagang (Metode Fisik / Periodik)',
      source: 'Materi Akuntansi Pengantar - Metode Fisik (7 hal.) & Kunci PD Nusantara Niaga (11 hal.)',
      desc: 'Seluruh tahapan siklus akuntansi metode fisik/periodik dari bukti transaksi, jurnal khusus/umum, HPP, penyesuaian, neraca lajur, laporan keuangan, hingga jurnal penutup.',
      chapters: [
        {
          id: 'b1c1',
          title: '1. Konsep Dasar & Akun Khusus Perusahaan Dagang',
          goal: 'Memahami kegiatan utama perusahaan dagang dan mengenali seluruh akun khusus metode fisik.',
          body: 'Perusahaan dagang membeli barang jadi dari pemasok dan menjualnya kembali tanpa mengubah bentuk fisik barang. Akun khusus yang digunakan: Persediaan Barang Dagang, Pembelian, Retur Pembelian & Pengurangan Harga, Potongan Pembelian, Beban Angkut Pembelian (FOB Shipping Point), Penjualan, Retur Penjualan & PH, Potongan Penjualan, dan Beban Angkut Penjualan (FOB Destination).',
          example: 'PD Nusantara Niaga membeli barang dagang kredit dari PT Surya Abadi Rp45.000.000 (3/10, n/30) FOB Shipping Point + ongkir Rp1.250.000 → D: Pembelian Rp45.000.000, D: Beban Angkut Pembelian Rp1.250.000, K: Utang Dagang Rp46.250.000.',
          summary: 'Metode fisik memakai akun sementara Pembelian; mutasi tidak langsung masuk ke akun Persediaan Barang Dagang.'
        },
        {
          id: 'b1c2',
          title: '2. Pencatatan Pembelian, Retur, Potongan & Biaya Angkut',
          goal: 'Mencatat transaksi pembelian dan pelunasan dalam masa potongan dengan benar.',
          body: 'Pembelian tunai/kredit mendebit akun Pembelian. Retur pembelian mengkredit akun Retur Pembelian & PH. Potongan tunai (mis. 3/10, n/30) hanya dihitung dari harga barang bersih setelah dikurangi retur dan rabat, TIDAK termasuk ongkos angkut yang ditalangi penjual.',
          example: 'Pelunasan PT Surya Abadi (10 Des 2026): Utang Rp46.250.000 − Retur Rp3.000.000 = Rp43.250.000. Potongan 3% × Rp42.000.000 = Rp1.260.000. Kas dibayar = Rp41.990.000.',
          summary: 'Rabat perdagangan (mis. 5% pada UD Bintang Timur 14 Des: 95% × Rp32jt = Rp30,4jt) langsung mengurangi faktur dan tidak dicatat terpisah.'
        },
        {
          id: 'b1c3',
          title: '3. Pencatatan Penjualan, Retur & Potongan Penjualan',
          goal: 'Mencatat penjualan tunai/kredit beserta retur dan potongan tunai.',
          body: 'Pada metode fisik, penjualan hanya dicatat dengan 1 jurnal (tanpa menjurnal HPP). Jika syarat penyerahan FOB Destination, ongkos kirim dicatat sebagai Beban Angkut Penjualan (masuk kelompok Beban Operasional).',
          example: 'Penjualan CV Pelita Jaya 4 Des Rp64.000.000 (2/10, n/30) FOB Destination, ongkir Rp950.000 → (1) D: Piutang Dagang Rp64jt, K: Penjualan Rp64jt. (2) D: Beban Angkut Penjualan Rp950rb, K: Kas di Bank Rp950rb.',
          summary: 'Pelunasan dalam masa diskon 12 Des: 2% × (Rp64jt − Rp4jt retur) = Rp1.200.000; Kas diterima Rp58.800.000.'
        },
        {
          id: 'b1c4',
          title: '4. Perhitungan Pembelian Bersih, BTUD & HPP',
          goal: 'Menguasai rumus HPP wajib UAS untuk metode fisik/periodik.',
          body: 'Pembelian Bersih = Pembelian + Beban Angkut Pembelian − Retur Pembelian − Potongan Pembelian. Barang Tersedia untuk Dijual (BTUD) = Persediaan Awal + Pembelian Bersih. HPP = BTUD − Persediaan Akhir (hasil stock opname).',
          example: 'PD Nusantara Niaga (Des 2026): Pers. Awal Rp95.000.000 + Pembelian Bersih Rp72.390.000 = BTUD Rp167.390.000. Dikurangi Pers. Akhir Rp108.500.000 = HPP Rp58.890.000.',
          summary: 'Laba Kotor = Penjualan Bersih (Rp149.300.000) − HPP (Rp58.890.000) = Rp90.410.000.'
        },
        {
          id: 'b1c5',
          title: '5. Jurnal Penyesuaian Akhir Periode (9 Poin Kasus)',
          goal: 'Mampu menyusun penyesuaian persediaan, CKP, perlengkapan, beban dibayar di muka, penyusutan, dan akrual.',
          body: 'Pada metode fisik pendekatan Ikhtisar Laba Rugi: (1) Tutup persediaan awal (D: Ikhtisar L/R, K: Persediaan). (2) Munculkan persediaan akhir (D: Persediaan, K: Ikhtisar L/R). Selain itu sesuaikan CKP, pemakaian perlengkapan, asuransi, sewa, penyusutan aset tetap, pendapatan sewa diterima di muka, dan beban terutang (gaji/listrik).',
          example: 'PD Nusantara Niaga 31 Des 2026: CKP = 5% × Rp92jt − Rp2,4jt = Rp2.200.000. Penyusutan Kendaraan = ((Rp180jt − Rp30jt)/5)/12 = Rp2.500.000/bulan.',
          summary: 'Total Jurnal Penyesuaian PD Nusantara Niaga (Fisik) = Rp235.550.000.'
        },
        {
          id: 'b1c6',
          title: '6. Neraca Lajur, Laporan Keuangan & Jurnal Penutup',
          goal: 'Menyelesaikan siklus sampai laporan multiple-step dan penutupan akun nominal.',
          body: 'Laporan Laba Rugi bertahap memisahkan Penjualan Bersih, HPP, Laba Kotor, Beban Penjualan, Beban Adm & Umum, serta pos di luar usaha. Jurnal penutup menihilkan seluruh akun nominal ke Ikhtisar Laba Rugi lalu menutup Laba/Rugi dan Prive ke Modal.',
          example: 'PD Nusantara Niaga (Fisik): Laba Bersih Rp28.960.000 | Prive Rp6.500.000 | Modal Akhir Rp922.260.000 | Total Aset = Liabilitas + Ekuitas = Rp1.137.010.000.',
          summary: 'Setelah penutupan, hanya akun riil (Aset, Liabilitas, Ekuitas) yang tersisa di Neraca Saldo Setelah Penutupan.'
        }
      ]
    },
    {
      id: 'b2',
      badge: 'MATERI PENDUKUNG',
      title: 'Buku 2 — Siklus Akuntansi Perusahaan Dagang (Metode Perpetual)',
      source: 'Materi Akuntansi Pengantar - Metode Perpetual (5 hal.) & Kunci PD Nusantara Niaga (9 hal.)',
      desc: 'Sistem pencatatan real-time, kartu persediaan, jurnal penjualan ganda (harga jual & HPP), dan penyesuaian selisih fisik.',
      chapters: [
        {
          id: 'b2c1',
          title: '1. Konsep Dasar & Kartu Persediaan (Stock Card)',
          goal: 'Memahami karakteristik metode perpetual dan buku pembantu persediaan.',
          body: 'Setiap mutasi barang langsung dicatat ke akun Persediaan Barang Dagang dan Beban Pokok Penjualan (HPP). Tidak memakai akun Pembelian, Retur Pembelian, Potongan Pembelian, maupun Beban Angkut Pembelian.',
          example: 'Saat PD Nusantara Niaga membeli barang kredit Rp45jt + ongkir Rp1,25jt (2 Des), langsung dicatat: D: Persediaan Barang Dagang Rp46.250.000, K: Utang Dagang Rp46.250.000.',
          summary: 'Metode perpetual cocok untuk bisnis ritel modern dengan barcode & software akuntansi.'
        },
        {
          id: 'b2c2',
          title: '2. Jurnal Ganda Penjualan & Retur Penjualan',
          goal: 'Tidak lupa mencatat jurnal HPP setiap ada penjualan dan retur.',
          body: 'Penjualan dicatat 2 jurnal: (1) harga jual, (2) D: BPP/HPP, K: Persediaan. Retur penjualan barang layak jual juga 2 jurnal: (1) Retur Penjualan pada Piutang, (2) D: Persediaan, K: BPP/HPP.',
          example: '4 Des CV Pelita Jaya: Jual Rp64jt (HPP Rp38,4jt). Retur 8 Des: Rp4jt (HPP Rp2,4jt) → barang dikembalikan ke gudang sehingga Persediaan di-debit Rp2,4jt.',
          summary: 'Selisih fisik hasil stock opname (saldo buku Rp77.090.000 vs fisik Rp75.500.000 = Rp1.590.000) dibebankan ke HPP.'
        }
      ]
    },
    {
      id: 'b3',
      badge: 'PERBANDINGAN',
      title: 'Buku 3 — Perbandingan Metode Fisik vs Perpetual',
      source: 'Rangkuman komparatif dari kedua modul PD Nusantara Niaga',
      desc: 'Tabel perbandingan cepat agar tidak tertukar akun saat mengerjakan soal UAS.',
      chapters: [
        {
          id: 'b3c1',
          title: '1. Tabel Perbandingan Kunci (Transaksi yang Sama)',
          goal: 'Membedakan secara instan akun yang dipakai pada kedua metode.',
          body: 'Pembelian kredit: Fisik = D: Pembelian | Perpetual = D: Persediaan. Ongkir masuk: Fisik = D: Beban Angkut Pembelian | Perpetual = D: Persediaan. Diskon beli: Fisik = K: Potongan Pembelian | Perpetual = K: Persediaan. Penjualan: Fisik = 1 jurnal | Perpetual = 2 jurnal (+ HPP).',
          example: 'Diskon 3% PT Surya Abadi (Rp1.260.000): Fisik mengkredit Potongan Pembelian; Perpetual mengkredit Persediaan Barang Dagang.',
          summary: 'Fokus utama UAS adalah metode FISIK/PERIODIK — jangan membuat jurnal HPP saat penjualan.'
        }
      ]
    }
  ];

  // ==================== 2. BANK SOAL PILIHAN GANDA (12 SOAL) ====================
  const QUESTION_BANK = [
    { id: 'q1', cat: 'Jurnal Fisik', level: 'Mudah', q: 'Pada metode fisik/periodik, saat PD Nusantara Niaga membeli barang dagang secara kredit Rp45.000.000 (2 Des), akun yang didebit adalah...', options: ['Persediaan Barang Dagang', 'Pembelian', 'Beban Pokok Penjualan', 'Utang Dagang'], answer: 1, explain: 'Metode fisik mendebit akun sementara Pembelian saat terjadi pembelian barang dagang.' },
    { id: 'q2', cat: 'FOB & Ongkir', level: 'Mudah', q: 'Syarat penyerahan FOB Shipping Point (ongkos kirim ditanggung pembeli) pada metode fisik dicatat pada akun...', options: ['Beban Angkut Penjualan', 'Beban Angkut Pembelian', 'Persediaan Barang Dagang', 'Beban Operasional Lainnya'], answer: 1, explain: 'Ongkos angkut pembelian (FOB Shipping Point) menambah harga perolehan pembelian melalui akun Beban Angkut Pembelian.' },
    { id: 'q3', cat: 'Perhitungan', level: 'Sedang', q: 'Pembelian Rp45.000.000, ongkir FOB Shipping Point Rp1.250.000, retur Rp3.000.000, syarat 3/10, n/30. Berapa potongan pembelian saat pelunasan hari ke-8?', options: ['Rp1.260.000', 'Rp1.297.500', 'Rp1.350.000', 'Rp1.387.500'], answer: 0, explain: 'Diskon dihitung dari harga barang bersih (tanpa ongkir): 3% × (Rp45.000.000 − Rp3.000.000) = Rp1.260.000.' },
    { id: 'q4', cat: 'Perhitungan', level: 'Sedang', q: 'UD Bintang Timur (14 Des): harga daftar Rp32.000.000 dengan rabat perdagangan 5%. Berapa nilai pembelian yang dicatat di jurnal?', options: ['Rp32.000.000', 'Rp30.400.000', 'Rp1.600.000', 'Rp33.600.000'], answer: 1, explain: 'Rabat perdagangan langsung mengurangi harga faktur: 95% × Rp32.000.000 = Rp30.400.000 (tidak dicatat sebagai potongan tunai).' },
    { id: 'q5', cat: 'Perhitungan HPP', level: 'Sulit', q: 'PD Nusantara Niaga (Fisik): Pers. Awal Rp95jt, Pembelian Rp75,4jt, Ongkir Beli Rp1,25jt, Retur Beli Rp3jt, Pot. Beli Rp1,26jt, Pers. Akhir Rp108,5jt. Berapa HPP?', options: ['Rp58.890.000', 'Rp72.390.000', 'Rp91.890.000', 'Rp167.390.000'], answer: 0, explain: 'Pembelian Bersih = 75,4 + 1,25 − 3 − 1,26 = Rp72.390.000. BTUD = 95 + 72,39 = Rp167.390.000. HPP = 167,39 − 108,5 = Rp58.890.000.' },
    { id: 'q6', cat: 'Penjualan', level: 'Sedang', q: 'Penjualan kredit CV Pelita Jaya Rp64jt, retur Rp4jt, pelunasan hari ke-8 (syarat 2/10, n/30). Berapa kas yang diterima?', options: ['Rp58.800.000', 'Rp58.720.000', 'Rp60.000.000', 'Rp62.720.000'], answer: 0, explain: 'Piutang bersih = Rp60.000.000. Potongan 2% = Rp1.200.000. Kas diterima = Rp60.000.000 − Rp1.200.000 = Rp58.800.000.' },
    { id: 'q7', cat: 'Penyesuaian', level: 'Sedang', q: 'Dalam metode fisik pendekatan Ikhtisar Laba Rugi, jurnal untuk memunculkan Persediaan Akhir Rp108.500.000 adalah...', options: ['D: Ikhtisar L/R | K: Persediaan', 'D: Persediaan Barang Dagang | K: Ikhtisar Laba Rugi', 'D: Pembelian | K: Persediaan', 'D: HPP | K: Persediaan'], answer: 1, explain: 'Untuk memunculkan aset persediaan akhir di neraca, Persediaan Barang Dagang didebit dan Ikhtisar Laba Rugi dikredit.' },
    { id: 'q8', cat: 'Penyesuaian', level: 'Sedang', q: 'Target CKP 5% × Piutang Rp92.000.000 = Rp4.600.000. Jika saldo awal CKP (K) adalah Rp2.400.000, berapa jurnal penyesuaian Beban Kerugian Piutang?', options: ['Rp4.600.000', 'Rp2.400.000', 'Rp2.200.000', 'Rp7.000.000'], answer: 2, explain: 'Penyesuaian CKP = Target saldo (Rp4.600.000) − Saldo awal kredit (Rp2.400.000) = Rp2.200.000.' },
    { id: 'q9', cat: 'Penyusutan', level: 'Sedang', q: 'Kendaraan harga perolehan Rp180.000.000, nilai residu Rp30.000.000, umur ekonomis 5 tahun. Berapa beban penyusutan untuk 1 bulan (Desember)?', options: ['Rp30.000.000', 'Rp3.000.000', 'Rp2.500.000', 'Rp1.500.000'], answer: 2, explain: '((Rp180.000.000 − Rp30.000.000) ÷ 5 tahun) ÷ 12 bulan = Rp30.000.000 ÷ 12 = Rp2.500.000.' },
    { id: 'q10', cat: 'Jurnal Penutup', level: 'Sedang', q: 'Pada metode fisik, akun manakah yang ditutup ke sisi DEBIT akun Ikhtisar Laba Rugi?', options: ['Penjualan', 'Retur Pembelian', 'Potongan Pembelian', 'Pembelian & Beban Operasional'], answer: 3, explain: 'Akun bersaldo debit (Pembelian, Beban Angkut Pembelian, Retur/Potongan Penjualan, dan semua Beban) dikredit saat ditutup ke Debit Ikhtisar Laba Rugi.' },
    { id: 'q11', cat: 'Perpetual', level: 'Sedang', q: 'Pada metode perpetual, saat terjadi penjualan kredit Rp64.000.000 (HPP Rp38.400.000), jurnal kedua yang wajib dicatat adalah...', options: ['D: Piutang | K: Penjualan', 'D: Pembelian | K: Kas', 'D: BPP/HPP Rp38.400.000 | K: Persediaan Rp38.400.000', 'Tidak ada jurnal kedua'], answer: 2, explain: 'Metode perpetual mencatat HPP dan pengurangan persediaan secara real-time pada saat penjualan.' },
    { id: 'q12', cat: 'Perpetual', level: 'Sulit', q: 'Jika saldo buku persediaan perpetual Rp77.090.000 namun hasil stock opname fisik hanya Rp75.500.000, jurnal penyesuaiannya adalah...', options: ['D: Persediaan Rp1.590.000 | K: HPP Rp1.590.000', 'D: HPP Rp1.590.000 | K: Persediaan Rp1.590.000', 'D: Ikhtisar L/R | K: Persediaan Rp77.090.000', 'Tidak perlu disesuaikan'], answer: 1, explain: 'Terjadi selisih kurang (kehilangan/penyusutan) sebesar Rp1.590.000 yang dibebankan ke HPP (D) dan mengurangi Persediaan (K).' }
  ];

  // ==================== 3. LATIHAN JURNAL INTERAKTIF ====================
  const JOURNAL_DRILLS = [
    {
      id: 'j1',
      title: '2 Des 2026 — Pembelian Kredit (Metode Fisik)',
      desc: 'PD Nusantara Niaga membeli barang dagang secara kredit dari PT Surya Abadi senilai Rp45.000.000 (syarat 3/10, n/30).',
      debit: 'Pembelian',
      credit: 'Utang Dagang',
      amount: 45000000,
      hint: 'Metode fisik memakai akun sementara Pembelian, bukan Persediaan Barang Dagang.'
    },
    {
      id: 'j2',
      title: '5 Des 2026 — Retur Pembelian (Metode Fisik)',
      desc: 'Mengembalikan barang dagang rusak kepada PT Surya Abadi senilai Rp3.000.000.',
      debit: 'Utang Dagang',
      credit: 'Retur Pembelian & PH',
      amount: 3000000,
      hint: 'Utang berkurang di Debit, Retur Pembelian & PH bertambah di Kredit.'
    },
    {
      id: 'j3',
      title: '8 Des 2026 — Retur Penjualan (Metode Fisik)',
      desc: 'Menerima pengembalian barang dagang dari CV Pelita Jaya sebesar Rp4.000.000.',
      debit: 'Retur Penjualan & PH',
      credit: 'Piutang Dagang',
      amount: 4000000,
      hint: 'Retur Penjualan bersaldo normal Debit dan mengurangi Piutang Dagang di Kredit.'
    },
    {
      id: 'j4',
      title: '31 Des 2026 — Penyesuaian Persediaan Akhir (Fisik)',
      desc: 'Memunculkan Persediaan Barang Dagang Akhir hasil stock opname sebesar Rp108.500.000 (pendekatan Ikhtisar L/R).',
      debit: 'Persediaan Barang Dagang',
      credit: 'Ikhtisar Laba Rugi',
      amount: 108500000,
      hint: 'Aset persediaan akhir dimunculkan di Debit.'
    }
  ];

  const ACC_OPTIONS = [
    'Kas di Bank', 'Piutang Dagang', 'Persediaan Barang Dagang', 'Utang Dagang',
    'Pembelian', 'Beban Angkut Pembelian', 'Retur Pembelian & PH', 'Potongan Pembelian',
    'Penjualan', 'Retur Penjualan & PH', 'Potongan Penjualan', 'Beban Angkut Penjualan',
    'Beban Pokok Penjualan', 'Ikhtisar Laba Rugi'
  ];

  function loadProg() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || { doneChapters: [], bestScore: 0, attempts: 0 }; }
    catch { return { doneChapters: [], bestScore: 0, attempts: 0 }; }
  }
  function saveProg(p) { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); }

  let prog = loadProg();
  let timerId = null;
  let timeLeft = 1800; // 30 menit Simulasi UAS
  const getQuestionBank = () => (Array.isArray(window.S3RVOX_QUESTION_BANK) && window.S3RVOX_QUESTION_BANK.length ? window.S3RVOX_QUESTION_BANK : QUESTION_BANK);
  let activeQuestions = [...getQuestionBank()];
  let userAnswers = {};
  let examSubmitted = false;
  let bankCourseFilter = 'ALL';
  let bankLevelFilter = 'ALL';
  let bankTypeFilter = 'ALL';
  let bankMode = 'uas'; // 'latihan' (feedback langsung) | 'uas' (kunci disembunyikan sampai selesai)

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function finishExam(autoTriggered = false) {
    if (examSubmitted) return;
    examSubmitted = true;
    clearInterval(timerId);
    let benar = 0;
    activeQuestions.forEach((q) => {
      const fb = document.getElementById('fb-' + q.id);
      const isOk = userAnswers[q.id] === q.answer;
      if (isOk) benar++;
      if (fb) {
        fb.style.display = 'block';
        const statusLabel = userAnswers[q.id] === undefined
          ? '<strong style="color:#d97706;">TIDAK DIJAWAB.</strong>'
          : isOk
            ? '<strong style="color:#059669;">BENAR!</strong>'
            : '<strong style="color:#dc2626;">BELUM TEPAT.</strong>';
        fb.innerHTML = `${statusLabel} Kunci: <strong>${String.fromCharCode(65 + q.answer)}</strong>.<br/>${q.explain}`;
      }
    });
    const skor = Math.round((benar / activeQuestions.length) * 100);
    const weak = Array.from(new Set(
      activeQuestions
        .filter((q) => userAnswers[q.id] !== q.answer && q.chapterId)
        .map((q) => q.chapterId)
    ));
    prog.attempts = (prog.attempts || 0) + 1;
    if (skor > (prog.bestScore || 0)) prog.bestScore = skor;
    prog.weakChapters = weak;
    prog.history = Array.isArray(prog.history) ? prog.history : [];
    prog.history.unshift({
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      score: skor,
      correct: benar,
      total: activeQuestions.length,
      course: bankCourseFilter
    });
    prog.history = prog.history.slice(0, 20);
    saveProg(prog);
    renderStats();
    const res = document.getElementById('lc-exam-result');
    if (res) {
      res.style.display = 'block';
      res.innerHTML = `<h3>Hasil Simulasi UAS: ${skor}% ${autoTriggered ? '(Waktu Habis)' : ''}</h3><p>Benar: <strong>${benar}</strong> dari <strong>${activeQuestions.length}</strong> soal. ${skor >= 80 ? 'Sangat siap untuk UAS!' : 'Pelajari ulang materi terkait dan coba simulasi kembali.'}</p>`;
      res.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  const escLc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const getCatalog = () => (Array.isArray(window.S3RVOX_CURRICULUM) && window.S3RVOX_CURRICULUM.length > 0 ? window.S3RVOX_CURRICULUM : BOOKS);
  let activeCourseFilter = 'ALL';
  let lcSearchQuery = '';

  function renderChapterRich(c, done) {
    const isRich = Boolean(c.concept && c.theory);
    if (!isRich) {
      return `
        <details style="border:1px solid rgba(148,163,184,.25);border-radius:10px;padding:10px;margin-bottom:8px;">
          <summary style="font-weight:600;cursor:pointer;">${done ? '✅ ' : ''}${escLc(c.title)}</summary>
          <div style="font-size:.85rem;line-height:1.55;margin-top:8px;">
            <p><strong>Tujuan:</strong> ${escLc(c.goal)}</p>
            <p>${escLc(c.body)}</p>
            <div class="sim-note"><strong>Contoh:</strong><br/>${escLc(c.example)}</div>
            <p style="margin-top:8px;"><strong>Ringkasan:</strong> ${escLc(c.summary)}</p>
            <button type="button" class="btn btn-primary btn-sm" data-mark-ch="${escLc(c.id)}">
              ${done ? 'Sudah Dipelajari ✓' : 'Tandai Selesai'}
            </button>
          </div>
        </details>`;
    }

    const termsHtml = (c.terms || []).length
      ? `<p style="margin:8px 0 4px;"><strong>Definisi Istilah:</strong></p><ul style="margin:0 0 8px;padding-left:18px;">${c.terms.map((t) => `<li>${escLc(t)}</li>`).join('')}</ul>`
      : '';
    const formulasHtml = (c.formulas || []).length
      ? `<div class="sim-note" style="margin:8px 0;"><strong>Rumus Penting:</strong><br/>${c.formulas.map((f) => `• <code>${escLc(f)}</code>`).join('<br/>')}</div>`
      : '';
    const stepsHtml = (c.solutionSteps || []).length
      ? `<p style="margin:8px 0 4px;"><strong>Penyelesaian Bertahap:</strong></p><ul style="margin:0 0 8px;padding-left:18px;list-style:none;">${c.solutionSteps.map((st) => `<li>${escLc(st)}</li>`).join('')}</ul>`
      : '';
    const mistakesHtml = (c.commonMistakes || []).length
      ? `<p style="margin:8px 0 4px;"><strong>Kesalahan yang Sering Terjadi:</strong></p><ul style="margin:0 0 8px;padding-left:18px;">${c.commonMistakes.map((m) => `<li>${escLc(m)}</li>`).join('')}</ul>`
      : '';

    return `
      <details style="border:1px solid rgba(148,163,184,.28);border-radius:12px;padding:12px;margin-bottom:10px;background:var(--surface-soft);">
        <summary style="font-weight:600;cursor:pointer;font-size:.9rem;">${done ? '✅ ' : ''}${escLc(c.title)} <span style="opacity:.6;font-size:.75rem;">(${escLc(c.id)})</span></summary>
        <div style="font-size:.86rem;line-height:1.6;margin-top:10px;">
          <p style="margin:0 0 6px;opacity:.85;"><em>${escLc(c.course)}</em> — ${escLc(c.description)}</p>
          <p><strong>Tujuan Pembelajaran:</strong> ${escLc(c.goal)}</p>
          <p><strong>Konsep Inti:</strong> ${escLc(c.concept)}</p>
          <p><strong>Teori Lengkap:</strong> ${escLc(c.theory)}</p>
          ${termsHtml}
          ${formulasHtml}
          <div class="sim-note" style="margin:8px 0;"><strong>Contoh Kasus:</strong><br/>${escLc(c.caseExample)}</div>
          ${stepsHtml}
          ${mistakesHtml}
          <div style="border:1px dashed rgba(79,70,229,.45);border-radius:10px;padding:10px;margin:10px 0;">
            <p style="margin:0 0 6px;"><strong>Latihan Bab:</strong> ${escLc(c.exercise)}</p>
            <details style="margin-top:6px;">
              <summary style="cursor:pointer;font-weight:600;color:var(--blue);font-size:.83rem;">Lihat Kunci Jawaban &amp; Pembahasan</summary>
              <p style="margin:6px 0 4px;"><strong>Kunci Jawaban:</strong> ${escLc(c.answerKey)}</p>
              <p style="margin:0;"><strong>Pembahasan:</strong> ${escLc(c.explanation)}</p>
            </details>
          </div>
          <p><strong>Rangkuman:</strong> ${escLc(c.summary)}</p>
          <p><strong>Evaluasi Pemahaman:</strong> ${escLc(c.checkQuestion)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="btn btn-primary btn-sm" data-mark-ch="${escLc(c.id)}">
              ${done ? 'Sudah Dipelajari ✓' : 'Tandai Selesai'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" style="color:var(--text);border-color:var(--border);background:var(--surface);" data-ask-ch="${escLc(c.title)}">
              Tanya S3RVOX AI
            </button>
          </div>
        </div>
      </details>`;
  }

  function renderBooks() {
    const el = document.getElementById('lc-books-container');
    if (!el) return;
    const catalog = getCatalog();
    const q = lcSearchQuery.trim().toLowerCase();

    const filterHtml = `
      <div class="sim-card" style="padding:12px;">
        <div class="sim-field" style="margin-bottom:8px;">
          <input id="lc-search-input" type="search" placeholder="Cari topik bab (mis. HPP, rekonsiliasi, penyusutan, perpetual)..." value="${escLc(lcSearchQuery)}" />
        </div>
        <div class="sim-subtabs" style="margin-bottom:0;padding-bottom:2px;">
          <button type="button" class="sim-subtab ${activeCourseFilter === 'ALL' ? 'active' : ''}" data-course-filter="ALL">Semua (${catalog.reduce((s, b) => s + b.chapters.length, 0)})</button>
          ${catalog.map((b) => `<button type="button" class="sim-subtab ${activeCourseFilter === b.id ? 'active' : ''}" data-course-filter="${escLc(b.id)}">${escLc(b.code ? b.code + '. ' : '')}${escLc(b.title.split('—')[0].trim())}</button>`).join('')}
        </div>
      </div>
    `;

    const visibleBooks = catalog
      .filter((b) => activeCourseFilter === 'ALL' || b.id === activeCourseFilter)
      .map((b) => {
        const chapters = q
          ? b.chapters.filter((c) => JSON.stringify(c).toLowerCase().includes(q))
          : b.chapters;
        return { ...b, chapters };
      })
      .filter((b) => b.chapters.length > 0);

    const booksHtml = visibleBooks.length
      ? visibleBooks.map((b) => {
          const doneInBook = b.chapters.filter((c) => prog.doneChapters.includes(c.id)).length;
          return `
            <div class="sim-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="pill-level">${escLc(b.badge)}</span>
                <small style="opacity:.75;">${doneInBook} / ${b.chapters.length} bab selesai</small>
              </div>
              <h3 style="margin:4px 0;">${escLc(b.code ? b.code + '. ' : '')}${escLc(b.title)}</h3>
              <p style="font-size:.86rem;opacity:.85;margin:0 0 12px;">${escLc(b.desc)}</p>
              ${b.chapters.map((c) => renderChapterRich(c, prog.doneChapters.includes(c.id))).join('')}
            </div>`;
        }).join('')
      : '<div class="sim-card"><p style="margin:0;opacity:.8;">Tidak ada bab yang cocok dengan pencarian Anda.</p></div>';

    el.innerHTML = filterHtml + booksHtml;

    const searchEl = document.getElementById('lc-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        lcSearchQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderBooks();
        const next = document.getElementById('lc-search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }
  }

  function renderBankAndExam() {
    const el = document.getElementById('lc-bank-container');
    if (!el) return;
    const drillsHtml = `
      <div class="sim-card">
        <h3>Latihan Jurnal Interaktif (PD Nusantara Niaga)</h3>
        <p style="font-size:.85rem;opacity:.8;margin-top:0;">Pilih akun Debit, Kredit, dan masukkan nominal lalu cek otomatis.</p>
        ${JOURNAL_DRILLS.map((d) => `
          <div style="border-top:1px solid rgba(148,163,184,.2);padding:12px 0;">
            <strong>${d.title}</strong>
            <p style="font-size:.84rem;margin:4px 0 8px;">${d.desc}</p>
            <div class="sim-form-grid">
              <div class="sim-field"><label>Akun Debit</label>
                <select id="jd-d-${d.id}">${ACC_OPTIONS.map((a) => `<option>${a}</option>`).join('')}</select>
              </div>
              <div class="sim-field"><label>Akun Kredit</label>
                <select id="jd-c-${d.id}">${ACC_OPTIONS.map((a) => `<option>${a}</option>`).join('')}</select>
              </div>
              <div class="sim-field"><label>Nominal (Rp)</label>
                <input id="jd-a-${d.id}" type="number" placeholder="Masukkan nominal" />
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" data-check-j="${d.id}">Cek Jurnal</button>
            <div class="sim-note" id="jfb-${d.id}" style="display:none;"></div>
          </div>
        `).join('')}
      </div>
    `;

    const questionsHtml = activeQuestions.map((item, i) => `
      <div class="sim-card">
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <span class="pill-level">${escLc(item.chapterId || item.cat || "UAS")} • ${escLc(item.level)}</span>
          <small>Soal ${i + 1} / ${activeQuestions.length}</small>
        </div>
        <p style="font-weight:600;font-size:.92rem;">${item.q}</p>
        <div style="display:grid;gap:6px;margin-top:8px;">
          ${item.options.map((opt, idx) => `
            <button type="button" class="sim-subtab ${userAnswers[item.id] === idx ? 'active' : ''}" style="text-align:left;border-radius:10px;" data-ans-q="${item.id}" data-ans-idx="${idx}">
              ${String.fromCharCode(65 + idx)}. ${opt}
            </button>
          `).join('')}
        </div>
        <div class="sim-note" id="fb-${item.id}" style="display:none;margin-top:10px;"></div>
      </div>
    `).join('');

    const courseOpts = `<option value="ALL">Semua Mata Kuliah</option>` + getCatalog().map((c) => `<option value="${escLc(c.id)}" ${bankCourseFilter === c.id ? 'selected' : ''}>${escLc(c.title)}</option>`).join('');
    el.innerHTML = drillsHtml + `
      <div class="sim-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <strong>Bank Soal Terintegrasi (${activeQuestions.length} Soal)</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="sim-subtab ${bankMode === 'latihan' ? 'active' : ''}" id="lc-mode-latihan">Mode Latihan</button>
            <button type="button" class="sim-subtab ${bankMode === 'uas' ? 'active' : ''}" id="lc-mode-uas">Mode UAS</button>
          </div>
        </div>
        <div class="sim-form-grid" style="margin-bottom:10px;">
          <div class="sim-field"><label>Filter Mata Kuliah</label><select id="lc-bank-course">${courseOpts}</select></div>
          <div class="sim-field"><label>Filter Tingkat</label>
            <select id="lc-bank-level">
              <option value="ALL" ${bankLevelFilter === 'ALL' ? 'selected' : ''}>Semua Level</option>
              <option value="Mudah" ${bankLevelFilter === 'Mudah' ? 'selected' : ''}>Mudah</option>
              <option value="Sedang" ${bankLevelFilter === 'Sedang' ? 'selected' : ''}>Sedang</option>
              <option value="Sulit" ${bankLevelFilter === 'Sulit' ? 'selected' : ''}>Sulit</option>
            </select>
          </div>
          <div class="sim-field"><label>Filter Tipe Soal</label>
            <select id="lc-bank-type">
              <option value="ALL" ${bankTypeFilter === 'ALL' ? 'selected' : ''}>Semua Tipe</option>
              <option value="pg" ${bankTypeFilter === 'pg' ? 'selected' : ''}>Pilihan Ganda</option>
              <option value="hitung" ${bankTypeFilter === 'hitung' ? 'selected' : ''}>Perhitungan</option>
              <option value="jurnal" ${bankTypeFilter === 'jurnal' ? 'selected' : ''}>Jurnal Transaksi</option>
              <option value="kasus" ${bankTypeFilter === 'kasus' ? 'selected' : ''}>Studi Kasus</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" style="color:var(--text);border-color:var(--border);background:var(--surface-soft);" id="lc-shuffle-btn">Acak Soal</button>
          <button type="button" class="btn btn-primary btn-sm" id="lc-finish-btn">${bankMode === 'uas' ? 'Selesai & Nilai UAS' : 'Rekap Skor Latihan'}</button>
        </div>
      </div>
      <div id="lc-exam-result" class="sim-card" style="display:none;"></div>
    ` + questionsHtml;

    const applyFilters = () => {
      bankCourseFilter = document.getElementById('lc-bank-course')?.value || 'ALL';
      bankLevelFilter = document.getElementById('lc-bank-level')?.value || 'ALL';
      bankTypeFilter = document.getElementById('lc-bank-type')?.value || 'ALL';
      activeQuestions = getQuestionBank().filter((q) =>
        (bankCourseFilter === 'ALL' || q.courseId === bankCourseFilter) &&
        (bankLevelFilter === 'ALL' || q.level === bankLevelFilter) &&
        (bankTypeFilter === 'ALL' || q.type === bankTypeFilter)
      );
      userAnswers = {};
      examSubmitted = false;
      renderBankAndExam();
    };
    ['lc-bank-course', 'lc-bank-level', 'lc-bank-type'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', applyFilters);
    });
    document.getElementById('lc-mode-latihan')?.addEventListener('click', () => {
      bankMode = 'latihan';
      examSubmitted = false;
      renderBankAndExam();
    });
    document.getElementById('lc-mode-uas')?.addEventListener('click', () => {
      bankMode = 'uas';
      userAnswers = {};
      examSubmitted = false;
      renderBankAndExam();
    });
  }

  function renderStats() {
    const totalCh = getCatalog().reduce((s, b) => s + b.chapters.length, 0);
    const doneCh = prog.doneChapters.length;
    const pct = totalCh ? Math.round((doneCh / totalCh) * 100) : 0;
    const el = document.getElementById('lc-stats-container');
    if (!el) return;
    el.innerHTML = `
      <div class="sim-kpi-grid">
        <div class="sim-kpi"><span>Progres Baca</span><strong>${pct}%</strong></div>
        <div class="sim-kpi"><span>Bab Selesai</span><strong>${doneCh} / ${totalCh}</strong></div>
        <div class="sim-kpi"><span>Skor Terbaik UAS</span><strong>${prog.bestScore}%</strong></div>
        <div class="sim-kpi"><span>Total Simulasi</span><strong>${prog.attempts}x</strong></div>
      </div>
    `;
  }

  function init() {
    if (!document.getElementById('view-learning')) return;

    document.querySelectorAll('[data-lctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-lctab]').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.lc-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('lcpanel-' + btn.dataset.lctab)?.classList.add('active');
      });
    });

    document.getElementById('lc-books-container')?.addEventListener('click', (e) => {
      const courseBtn = e.target?.closest('[data-course-filter]');
      if (courseBtn) {
        activeCourseFilter = courseBtn.dataset.courseFilter || 'ALL';
        renderBooks();
        return;
      }
      const askCh = e.target?.dataset?.askCh;
      if (askCh && window.askGuruAI) {
        window.askGuruAI(`Jelaskan secara mendalam dan sistematis materi "${askCh}" lengkap dengan contoh kasus dan 1 latihan singkat.`, 'dosen');
        return;
      }
      const chId = e.target?.dataset?.markCh;
      if (!chId) return;
      if (!prog.doneChapters.includes(chId)) prog.doneChapters.push(chId);
      else prog.doneChapters = prog.doneChapters.filter((id) => id !== chId);
      saveProg(prog);
      renderBooks();
      renderStats();
    });

    document.getElementById('view-learning')?.addEventListener('click', (e) => {
      // Cek Latihan Jurnal
      const jId = e.target?.dataset?.checkJ;
      if (jId) {
        const d = JOURNAL_DRILLS.find((x) => x.id === jId);
        const selD = document.getElementById('jd-d-' + jId)?.value;
        const selC = document.getElementById('jd-c-' + jId)?.value;
        const nom = Number(document.getElementById('jd-a-' + jId)?.value || 0);
        const fb = document.getElementById('jfb-' + jId);
        if (!d || !fb) return;
        fb.style.display = 'block';
        if (selD === d.debit && selC === d.credit && nom === d.amount) {
          fb.innerHTML = `<strong style="color:#059669;">BENAR & SEIMBANG!</strong> D: ${d.debit} / K: ${d.credit} sebesar Rp${d.amount.toLocaleString('id-ID')}.`;
        } else {
          fb.innerHTML = `<strong style="color:#dc2626;">BELUM TEPAT.</strong> ${d.hint}<br/>Kunci: D: <strong>${d.debit}</strong> | K: <strong>${d.credit}</strong> | Nominal: <strong>Rp${d.amount.toLocaleString('id-ID')}</strong>.`;
        }
        return;
      }

      // Pilih Jawaban Pilihan Ganda (mode UAS: kunci disembunyikan sampai selesai)
      const qId = e.target?.dataset?.ansQ;
      const idx = Number(e.target?.dataset?.ansIdx);
      if (qId && !Number.isNaN(idx)) {
        if (examSubmitted) return;
        userAnswers[qId] = idx;
        document.querySelectorAll(`[data-ans-q="${qId}"]`).forEach((btn) => {
          btn.classList.toggle('active', Number(btn.dataset.ansIdx) === idx);
        });
        const fb = document.getElementById('fb-' + qId);
        if (fb) {
          fb.style.display = 'block';
          if (bankMode === 'latihan') {
            const q = activeQuestions.find((x) => x.id === qId);
            if (q) {
              const ok = idx === q.answer;
              fb.innerHTML = `${ok ? '<strong style="color:#059669;">BENAR!</strong>' : '<strong style="color:#dc2626;">BELUM TEPAT.</strong> Kunci: <strong>' + String.fromCharCode(65 + q.answer) + '</strong>.'}<br/>${escLc(q.explain)}`;
            }
          } else {
            fb.innerHTML = `Jawaban <strong>${String.fromCharCode(65 + idx)}</strong> tersimpan. Pembahasan akan tampil setelah klik <strong>Selesai & Nilai UAS</strong>.`;
          }
        }
        return;
      }

      // Acak Soal (Fisher-Yates)
      if (e.target?.id === 'lc-shuffle-btn') {
        activeQuestions = shuffleArray(activeQuestions.length ? activeQuestions : getQuestionBank());
        userAnswers = {};
        examSubmitted = false;
        renderBankAndExam();
        return;
      }

      // Selesai & Nilai UAS
      if (e.target?.id === 'lc-finish-btn') {
        finishExam(false);
      }
    });

    document.getElementById('lc-start-timer')?.addEventListener('click', () => {
      clearInterval(timerId);
      timeLeft = 1800;
      const out = document.getElementById('lc-timer-display');
      timerId = setInterval(() => {
        timeLeft--;
        const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
        const s = String(timeLeft % 60).padStart(2, '0');
        if (out) out.textContent = `${m}:${s}`;
        if (timeLeft <= 0) {
          clearInterval(timerId);
          finishExam(true);
        }
      }, 1000);
    });

    renderBooks();
    renderBankAndExam();
    renderStats();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
