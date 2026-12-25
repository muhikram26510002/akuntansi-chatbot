// S3RVOX AI STIE V2.0 — Career Training, Unified Analytics, Student Account, & Certificate Center
(() => {
  const PROFILE_KEY = 's3rvox_student_profile_v2';
  const CAREER_KEY = 's3rvox_career_progress_v2';
  const CERT_KEY = 's3rvox_certificates_v2';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const CAREER_TASKS = [
    {
      id: 'kar-kas-kecil',
      title: '1. Kas Kecil (Imprest) & Cash Opname',
      caseText: 'Plafon kas kecil kantor Makassar Rp2.500.000. Akhir minggu tersisa uang fisik Rp850.000 dan bukti keluar (nota BBM, ATK, galon) Rp1.650.000. Berapa jumlah pengisian kembali?',
      options: ['Rp850.000', 'Rp1.650.000', 'Rp2.500.000', 'Rp800.000'],
      answer: 1,
      explain: 'Pada metode imprest, kas kecil diisi kembali tepat sebesar total bukti pengeluaran (Rp1.650.000) agar kembali ke plafon Rp2.500.000.'
    },
    {
      id: 'kar-rek-bank',
      title: '2. Rekonsiliasi Bank Bulanan',
      caseText: 'Saldo buku bank perusahaan Rp12.400.000. Rekening koran menunjukkan bunga bank Rp150.000 dan biaya admin Rp30.000 yang belum dicatat perusahaan. Berapa saldo kas bank disesuaikan?',
      options: ['Rp12.520.000', 'Rp12.550.000', 'Rp12.280.000', 'Rp12.400.000'],
      answer: 0,
      explain: 'Rp12.400.000 + Rp150.000 − Rp30.000 = Rp12.520.000.'
    },
    {
      id: 'kar-faktur',
      title: '3. Verifikasi Faktur & Bukti Kas Keluar',
      caseText: 'Seorang staf mengajukan klaim beli tinta printer Rp275.000 hanya dengan tangkapan layar transfer tanpa nota toko. Tindakan admin keuangan yang tepat adalah...',
      options: ['Langsung bayar tanpa catatan', 'Meminta nota/kuitansi asli lalu membuat BKK bernomor urut dan minta paraf pimpinan', 'Mencatat sebagai Piutang Usaha', 'Memasukkannya ke modal'],
      answer: 1,
      explain: 'Setiap pengeluaran kas wajib memiliki bukti transaksi sah, nomor urut BKK, dan otorisasi pimpinan.'
    },
    {
      id: 'kar-excel',
      title: '4. Rumus Excel Akuntansi Dasar',
      caseText: 'Di Microsoft Excel/Google Sheets, Anda ingin menjumlahkan total kolom Nominal (D2:D50) HANYA untuk kategori "Beban Listrik" pada kolom C (C2:C50). Rumus yang benar adalah...',
      options: ['=SUM(D2:D50)', '=SUMIF(C2:C50,"Beban Listrik",D2:D50)', '=COUNT(D2:D50)', '=AVERAGE(C2:C50)'],
      answer: 1,
      explain: 'SUMIF(rentang_kriteria, kriteria, rentang_jumlah) menjumlahkan nominal berdasarkan kondisi kategori tertentu.'
    },
    {
      id: 'kar-arsip',
      title: '5. Pengarsipan Digital & Laporan Bulanan',
      caseText: 'Anda menerima faktur supplier PT Celebes Jaya tanggal 25 Desember 2026 sebesar Rp4.200.000 dengan kode BKK-019. Format nama file arsip terbaik adalah...',
      options: ['foto_faktur.jpg', 'BKK terbaru.pdf', '2026-12-25_BKK-019_PTCelebesJaya_4200000.pdf', 'desember.pdf'],
      answer: 2,
      explain: 'Format YYYY-MM-DD_KODE_VENDOR_NOMINAL memudahkan pengurutan kronologis dan pencarian saat audit.'
    },
    {
      id: 'kar-pajak',
      title: '6. Administrasi Perpajakan Dasar UMKM',
      caseText: 'Mengapa admin keuangan UMKM wajib merekap total omzet (penjualan bruto) setiap bulan secara rapi?',
      options: ['Untuk menghapus seluruh utang bank', 'Sebagai dasar penghitungan kewajiban pajak bulanan/tahunan sesuai ketentuan berlaku', 'Agar tidak perlu membuat laporan laba rugi', 'Untuk mengganti buku besar'],
      answer: 1,
      explain: 'Rekap omzet bruto bulanan merupakan dasar administrasi kepatuhan pajak dan pelaporan SPT bagi UMKM.'
    }
  ];

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function loadProfile() {
    const id = window.APP_IDENTITY || {};
    return loadJson(PROFILE_KEY, {
      nama: id.nama || 'Mahasiswa STIE',
      nim: id.nim || '',
      kampus: id.institusi || 'STIE Makassar',
      target: 'Menguasai siklus akuntansi & siap kerja admin keuangan'
    });
  }

  function renderCareer() {
    const container = document.getElementById('career-tasks-container');
    const summary = document.getElementById('career-summary');
    if (!container) return;

    const careerProg = loadJson(CAREER_KEY, {});
    const completed = CAREER_TASKS.filter((t) => careerProg[t.id]?.correct).length;
    const pct = Math.round((completed / CAREER_TASKS.length) * 100);

    if (summary) {
      summary.innerHTML = `
        <div class="sim-kpi-grid" style="margin-bottom:0;">
          <div class="sim-kpi"><span>Tugas Praktik Lulus</span><strong>${completed} / ${CAREER_TASKS.length}</strong></div>
          <div class="sim-kpi"><span>Skor Kesiapan Praktik</span><strong>${pct}%</strong></div>
        </div>
        <div class="sim-note">Status kesiapan kerja dihitung hanya dari tugas praktik yang benar-benar diselesaikan dengan jawaban tepat, bukan dari sekadar membaca materi.</div>
      `;
    }

    container.innerHTML = CAREER_TASKS.map((t) => {
      const state = careerProg[t.id];
      const feedback = state
        ? `<div class="sim-note" style="margin-top:8px;"><strong style="color:${state.correct ? '#059669' : '#dc2626'};">${state.correct ? 'LULUS PRAKTIK!' : 'BELUM TEPAT — COBA LAGI.'}</strong> ${esc(t.explain)}</div>`
        : '';
      return `
        <div class="sim-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <h3 style="margin:0;font-size:1rem;">${esc(t.title)}</h3>
            <span class="status-pill ${state?.correct ? 'done' : ''}">${state?.correct ? '✓ Lulus' : 'Belum'}</span>
          </div>
          <p style="font-size:.88rem;line-height:1.55;">${esc(t.caseText)}</p>
          <div style="display:grid;gap:6px;">
            ${t.options.map((opt, idx) => `
              <button type="button" class="sim-subtab ${state?.choice === idx ? 'active' : ''}" style="text-align:left;border-radius:10px;" data-kar-id="${esc(t.id)}" data-kar-idx="${idx}">
                ${String.fromCharCode(65 + idx)}. ${esc(opt)}
              </button>
            `).join('')}
          </div>
          ${feedback}
        </div>`;
    }).join('');
  }

  function renderUnifiedAnalytics() {
    const box = document.getElementById('analytics-v2-container');
    if (!box) return;

    const catalog = Array.isArray(window.S3RVOX_CURRICULUM) ? window.S3RVOX_CURRICULUM : [];
    const totalChapters = catalog.reduce((s, c) => s + c.chapters.length, 0) || 35;
    const uasProg = loadJson('s3rvox_uas_progress_v2', { doneChapters: [], bestScore: 0, attempts: 0, history: [], weakChapters: [] });
    const careerProg = loadJson(CAREER_KEY, {});
    const careerDone = CAREER_TASKS.filter((t) => careerProg[t.id]?.correct).length;
    const doneCh = Array.isArray(uasProg.doneChapters) ? uasProg.doneChapters.length : 0;
    const pctMateri = Math.round((doneCh / totalChapters) * 100);

    const barsHtml = catalog.map((c) => {
      const doneInC = c.chapters.filter((ch) => (uasProg.doneChapters || []).includes(ch.id)).length;
      const pct = c.chapters.length ? Math.round((doneInC / c.chapters.length) * 100) : 0;
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:4px;">
            <span><strong>${esc(c.code)}. ${esc(c.title)}</strong></span>
            <span>${doneInC}/${c.chapters.length} (${pct}%)</span>
          </div>
          <div class="mini-progress" style="height:8px;"><div class="mini-progress-fill" style="width:${pct}%;"></div></div>
        </div>`;
    }).join('');

    const weakHtml = Array.isArray(uasProg.weakChapters) && uasProg.weakChapters.length
      ? `<p style="margin:6px 0 0;font-size:.84rem;">Bab yang perlu diulang dari UAS terakhir: <strong>${uasProg.weakChapters.map(esc).join(', ')}</strong></p>`
      : '<p style="margin:6px 0 0;font-size:.84rem;opacity:.8;">Belum ada data kelemahan bab — selesaikan minimal 1 Simulasi UAS.</p>';

    box.innerHTML = `
      <div class="sim-card">
        <h3 style="margin-top:0;">Ringkasan Terpadu V2.0 (Data Nyata Perangkat)</h3>
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><span>Bab Learning Center</span><strong>${doneCh} / ${totalChapters} (${pctMateri}%)</strong></div>
          <div class="sim-kpi"><span>Skor Terbaik UAS</span><strong>${uasProg.bestScore || 0}%</strong></div>
          <div class="sim-kpi"><span>Total Simulasi UAS</span><strong>${uasProg.attempts || 0}x</strong></div>
          <div class="sim-kpi"><span>Praktik Karier Lulus</span><strong>${careerDone} / ${CAREER_TASKS.length}</strong></div>
        </div>
        ${barsHtml}
        ${weakHtml}
      </div>`;
  }

  function renderAccountAndCert() {
    const p = loadProfile();
    const namaEl = document.getElementById('akun-nama');
    const nimEl = document.getElementById('akun-nim');
    const kampusEl = document.getElementById('akun-kampus');
    const targetEl = document.getElementById('akun-target');
    if (namaEl) namaEl.value = p.nama || '';
    if (nimEl) nimEl.value = p.nim || '';
    if (kampusEl) kampusEl.value = p.kampus || '';
    if (targetEl) targetEl.value = p.target || '';

    const certs = loadJson(CERT_KEY, []);
    const certList = document.getElementById('cert-list');
    if (certList) {
      certList.innerHTML = certs.length
        ? certs.map((c) => `
          <div class="sim-card" style="border:2px solid #4f46e5;">
            <div style="text-align:center;">
              <small style="letter-spacing:.08em;font-weight:700;color:var(--purple);">SERTIFIKAT INTERNAL PENYELESAIAN PELATIHAN</small>
              <h3 style="margin:6px 0;font-size:1.25rem;">S3RVOX AI STIE</h3>
              <p style="margin:4px 0;font-size:.85rem;">Diberikan kepada:</p>
              <strong style="font-size:1.15rem;display:block;margin:4px 0;">${esc(c.nama)}</strong>
              <p style="margin:4px 0;font-size:.84rem;">Program: <strong>${esc(c.program)}</strong><br/>Nilai Terverifikasi: <strong>${esc(c.score)}%</strong> | Tanggal: <strong>${esc(c.date)}</strong></p>
              <p style="margin:8px 0 0;font-size:.78rem;">No: <code>${esc(c.number)}</code> &nbsp;|&nbsp; Kode Verifikasi: <code>${esc(c.verifyCode)}</code></p>
              <small style="display:block;margin-top:8px;opacity:.7;">Sertifikat ini merupakan bukti penyelesaian internal platform S3RVOX AI STIE, bukan sertifikasi profesi resmi atau akreditasi pemerintah.</small>
            </div>
          </div>`).join('')
        : '<p style="font-size:.85rem;opacity:.8;">Belum ada sertifikat diterbitkan. Selesaikan minimal 1 Simulasi UAS (skor ≥ 70%) atau 4 tugas Karier untuk menerbitkan sertifikat internal.</p>';
    }
  }

  function exportAllBackup() {
    const keys = [
      'akuntansi_ai_progress_v1',
      's3rvox_uas_progress_v2',
      's3rvox_simulasi_celebes_v1',
      's3rvox_simulasi_nusantara_v2',
      's3rvox_simulasi_nusantara_v3',
      's3rvox_usaha_mandiri_v1',
      's3rvox_perpustakaan_dosen_v1',
      's3rvox_simulasi_rini_v2',
      's3rvox_simulasi_studio_v2',
      'akuntansi_ai_chat_history',
      'akuntansi_ai_theme',
      PROFILE_KEY,
      CAREER_KEY,
      CERT_KEY
    ];
    const data = {};
    keys.forEach((k) => {
      const val = localStorage.getItem(k);
      if (val !== null) data[k] = val;
    });
    const payload = { app: 'S3RVOX AI STIE V3.0', exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `s3rvox-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function init() {
    // Career task clicks
    document.getElementById('career-tasks-container')?.addEventListener('click', (e) => {
      const btn = e.target?.closest('[data-kar-id]');
      if (!btn) return;
      const id = btn.dataset.karId;
      const idx = Number(btn.dataset.karIdx);
      const task = CAREER_TASKS.find((t) => t.id === id);
      if (!task) return;
      const prog = loadJson(CAREER_KEY, {});
      prog[id] = { choice: idx, correct: idx === task.answer, updatedAt: new Date().toISOString() };
      saveJson(CAREER_KEY, prog);
      renderCareer();
      renderUnifiedAnalytics();
    });

    // Save Student Profile
    document.getElementById('akun-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const profile = {
        nama: document.getElementById('akun-nama').value.trim() || 'Mahasiswa STIE',
        nim: document.getElementById('akun-nim').value.trim(),
        kampus: document.getElementById('akun-kampus').value.trim() || 'STIE Makassar',
        target: document.getElementById('akun-target').value.trim()
      };
      saveJson(PROFILE_KEY, profile);
      alert('Profil mahasiswa berhasil disimpan di perangkat ini.');
      renderAccountAndCert();
    });

    // Backup & Restore JSON
    document.getElementById('btn-backup-json')?.addEventListener('click', exportAllBackup);
    document.getElementById('input-restore-json')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed || typeof parsed.data !== 'object') {
            alert('Format file backup tidak valid.');
            return;
          }
          if (!confirm('Pulihkan data dari file backup ini? Data saat ini pada kunci yang sama akan diperbarui.')) return;
          Object.entries(parsed.data).forEach(([k, v]) => {
            if (typeof v === 'string') localStorage.setItem(k, v);
          });
          alert('Data berhasil dipulihkan! Halaman akan dimuat ulang.');
          location.reload();
        } catch {
          alert('Gagal membaca file backup JSON.');
        }
      };
      reader.readAsText(file);
    });

    // Issue Certificate
    document.getElementById('btn-issue-cert')?.addEventListener('click', () => {
      const profile = loadProfile();
      const uasProg = loadJson('s3rvox_uas_progress_v2', { bestScore: 0 });
      const careerProg = loadJson(CAREER_KEY, {});
      const careerDone = CAREER_TASKS.filter((t) => careerProg[t.id]?.correct).length;
      const careerPct = Math.round((careerDone / CAREER_TASKS.length) * 100);

      if ((uasProg.bestScore || 0) < 70 && careerDone < 4) {
        alert('Syarat sertifikat internal belum terpenuhi. Raih skor UAS minimal 70% atau lulus minimal 4 tugas praktik Karier.');
        return;
      }

      const score = Math.max(uasProg.bestScore || 0, careerPct);
      const year = new Date().getFullYear();
      const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
      const certs = loadJson(CERT_KEY, []);
      certs.unshift({
        nama: profile.nama,
        program: 'Pelatihan Akuntansi Terpadu S3RVOX AI STIE V2.0',
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
        score,
        number: `SX-STIE/${year}/${String(certs.length + 1).padStart(3, '0')}`,
        verifyCode: `SX-${year}-${rand}`
      });
      saveJson(CERT_KEY, certs);
      renderAccountAndCert();
    });

    // Verify Certificate
    document.getElementById('btn-verify-cert')?.addEventListener('click', () => {
      const code = (document.getElementById('verify-cert-input')?.value || '').trim().toUpperCase();
      const out = document.getElementById('verify-cert-out');
      if (!out) return;
      const certs = loadJson(CERT_KEY, []);
      const found = certs.find((c) => c.verifyCode.toUpperCase() === code);
      out.innerHTML = found
        ? `<strong style="color:#059669;">VALID (Terdaftar di perangkat ini):</strong> ${esc(found.nama)} — ${esc(found.program)} (Skor ${esc(found.score)}%, ${esc(found.date)}).`
        : `<strong style="color:#dc2626;">Kode tidak ditemukan</strong> di catatan perangkat ini.`;
    });

    // Print Certificate
    document.getElementById('btn-print-cert')?.addEventListener('click', () => window.print());

    // Refresh analytics whenever Progres view is opened
    document.querySelectorAll('[data-nav="progres"]').forEach((btn) => {
      btn.addEventListener('click', renderUnifiedAnalytics);
    });

    renderCareer();
    renderUnifiedAnalytics();
    renderAccountAndCert();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
