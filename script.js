(function () {
  const PROGRESS_KEY = 'akuntansi_ai_progress_v1';
  const THEME_KEY = 'akuntansi_ai_theme';

  // Identitas Akademik (dipertahankan)
  const APP_IDENTITY = {
    institusi: 'Sekolah Tinggi Ilmu Ekonomi Makassar (STIE MAKASSAR)',
    nama: 'Muh Ikram',
    nim: '26510002',
    dosenPembimbing: 'Dr. Ariyanti Inayah, S.E.,M.Si'
  };
  window.APP_IDENTITY = APP_IDENTITY;

  const MATERI_DATA = [
    {
      id: 'persamaan-dasar',
      level: 'pemula',
      title: 'Persamaan Dasar Akuntansi',
      summary: 'Memahami rumus inti Aset = Liabilitas + Ekuitas dengan contoh transaksi nyata.',
      body: `
        <h4>Rumus Utama</h4>
        <p><strong>Aset = Liabilitas + Ekuitas</strong></p>
        <ul>
          <li><strong>Aset (Harta):</strong> Kas, piutang, perlengkapan, peralatan.</li>
          <li><strong>Liabilitas (Utang):</strong> Utang usaha, utang bank.</li>
          <li><strong>Ekuitas (Modal):</strong> Setoran pemilik dan laba usaha.</li>
        </ul>
        <h4>Contoh Transaksi</h4>
        <p>Setor modal tunai Rp2.000.000 ke usaha membuat <strong>Kas (+)</strong> Rp2.000.000 dan <strong>Modal (+)</strong> Rp2.000.000.</p>
      `
    },
    {
      id: 'debit-kredit',
      level: 'pemula',
      title: 'Aturan Debit & Kredit',
      summary: 'Cara paling mudah menentukan posisi saldo normal setiap kelompok akun.',
      body: `
        <h4>Prinsip Double-Entry</h4>
        <p>Setiap transaksi selalu memengaruhi minimal 2 akun dengan total <strong>Debit = Kredit</strong>.</p>
        <ul>
          <li><strong>Aset, Beban, Prive:</strong> Bertambah di <strong>Debit</strong>, berkurang di Kredit.</li>
          <li><strong>Liabilitas, Ekuitas, Pendapatan:</strong> Bertambah di <strong>Kredit</strong>, berkurang di Debit.</li>
        </ul>
      `
    },
    {
      id: 'jurnal-umum',
      level: 'pemula',
      title: 'Jurnal Umum & Analisis Transaksi',
      summary: 'Mencatat transaksi harian secara kronologis berdasarkan bukti transaksi.',
      body: `
        <h4>Langkah Mencatat Jurnal</h4>
        <ul>
          <li>Identifikasi minimal 2 akun yang berubah.</li>
          <li>Tentukan apakah masing-masing bertambah atau berkurang.</li>
          <li>Masukkan ke kolom Debit dan Kredit dengan nominal seimbang.</li>
        </ul>
        <h4>Contoh: Beli Peralatan Tunai Rp1.500.000</h4>
        <p>Debit: Peralatan Rp1.500.000 | Kredit: Kas Rp1.500.000.</p>
      `
    },
    {
      id: 'buku-besar-neraca',
      level: 'menengah',
      title: 'Buku Besar & Neraca Saldo',
      summary: 'Memposting jurnal ke buku besar dan memastikan saldo akhir seimbang.',
      body: `
        <h4>Fungsi Buku Besar</h4>
        <p>Mengelompokkan semua mutasi per akun (misal semua mutasi Kas dikumpulkan di akun Kas).</p>
        <h4>Neraca Saldo</h4>
        <p>Daftar seluruh saldo akhir akun dari buku besar. Total kolom <strong>Debit</strong> wajib sama dengan total <strong>Kredit</strong>.</p>
      `
    },
    {
      id: 'jurnal-penyesuaian',
      level: 'menengah',
      title: 'Jurnal Penyesuaian',
      summary: 'Menyesuaikan akun di akhir periode agar laporan keuangan mencerminkan kondisi sebenarnya.',
      body: `
        <h4>Akun yang Sering Disesuaikan</h4>
        <ul>
          <li>Pemakaian perlengkapan.</li>
          <li>Beban penyusutan aset tetap.</li>
          <li>Beban atau pendapatan yang masih harus dibayar/diterima.</li>
        </ul>
      `
    },
    {
      id: 'laporan-keuangan',
      level: 'lanjutan',
      title: 'Laporan Keuangan Lengkap',
      summary: 'Memahami Laba Rugi, Perubahan Modal, Neraca, dan Arus Kas.',
      body: `
        <h4>Urutan Menyusun Laporan</h4>
        <ul>
          <li><strong>Laporan Laba Rugi:</strong> Pendapatan − Beban = Laba/Rugi Bersih.</li>
          <li><strong>Perubahan Modal:</strong> Modal Awal + Laba − Prive = Modal Akhir.</li>
          <li><strong>Neraca (Posisi Keuangan):</strong> Aset, Liabilitas, dan Ekuitas per tanggal tertentu.</li>
          <li><strong>Arus Kas:</strong> Arus kas masuk dan keluar (operasi, investasi, pendanaan).</li>
        </ul>
      `
    },
    {
      id: 'penyusutan-aset',
      level: 'lanjutan',
      title: 'Penyusutan Aset Tetap',
      summary: 'Menghitung alokasi biaya aset tetap dengan metode garis lurus.',
      body: `
        <h4>Rumus Garis Lurus</h4>
        <p><strong>Penyusutan/Tahun = (Harga Perolehan − Nilai Sisa) ÷ Umur Ekonomis</strong></p>
        <p>Jurnal penyesuaiannya: <strong>Debit</strong> Beban Penyusutan, <strong>Kredit</strong> Akumulasi Penyusutan.</p>
      `
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      topic: 'pemula',
      q: 'Pemilik menyetor uang tunai Rp5.000.000 sebagai modal awal usaha. Bagaimana pencatatan jurnalnya?',
      options: [
        'Debit: Modal Rp5.000.000 | Kredit: Kas Rp5.000.000',
        'Debit: Kas Rp5.000.000 | Kredit: Modal Rp5.000.000',
        'Debit: Kas Rp5.000.000 | Kredit: Pendapatan Rp5.000.000',
        'Debit: Piutang Rp5.000.000 | Kredit: Modal Rp5.000.000'
      ],
      answer: 1,
      explain: 'Kas (Aset) bertambah dicatat di Debit, dan Modal (Ekuitas) bertambah dicatat di Kredit.'
    },
    {
      topic: 'pemula',
      q: 'Saldo normal untuk kelompok akun Aset, Beban, dan Prive adalah di sisi...',
      options: ['Kredit', 'Debit', 'Netral', 'Neraca'],
      answer: 1,
      explain: 'Aset, Beban, dan Prive semuanya memiliki saldo normal di sisi Debit (+).'
    },
    {
      topic: 'menengah',
      q: 'Usaha membeli peralatan seharga Rp3.000.000 secara kredit. Pengaruhnya terhadap persamaan dasar akuntansi adalah...',
      options: [
        'Aset berkurang, Liabilitas berkurang',
        'Aset bertambah, Ekuitas bertambah',
        'Aset bertambah, Liabilitas bertambah',
        'Tidak memengaruhi Aset'
      ],
      answer: 2,
      explain: 'Peralatan (Aset) bertambah Rp3.000.000 dan Utang Usaha (Liabilitas) bertambah Rp3.000.000.'
    },
    {
      topic: 'menengah',
      q: 'Daftar yang memuat saldo akhir seluruh akun dari buku besar untuk mengecek keseimbangan Debit dan Kredit disebut...',
      options: ['Jurnal Umum', 'Neraca Saldo', 'Laporan Arus Kas', 'Faktur'],
      answer: 1,
      explain: 'Neraca Saldo (Trial Balance) digunakan untuk memeriksa kesamaan total Debit dan Kredit setelah posting.'
    },
    {
      topic: 'lanjutan',
      q: 'Sebuah oven listrik dibeli Rp6.000.000 tanpa nilai sisa dengan umur ekonomis 5 tahun. Berapa penyusutan per tahun (metode garis lurus)?',
      options: ['Rp1.000.000', 'Rp1.200.000', 'Rp1.500.000', 'Rp600.000'],
      answer: 1,
      explain: 'Rumus garis lurus: (Rp6.000.000 − 0) ÷ 5 tahun = Rp1.200.000 per tahun.'
    }
  ];

  const DAILY_QUESTION = {
    q: 'Menerima pendapatan jasa/penjualan tunai Rp450.000. Akun apa yang dicatat di sisi Kredit?',
    options: ['Kas', 'Beban', 'Pendapatan', 'Peralatan'],
    answer: 2,
    explain: 'Kas (Aset) bertambah di Debit, sedangkan Pendapatan bertambah di Kredit.'
  };

  function renderAcademicIdentity() {
    const mainEl = document.querySelector('.app-main');
    if (!mainEl || document.getElementById('academic-identity-card')) return;

    const card = document.createElement('footer');
    card.id = 'academic-identity-card';
    card.style.cssText =
      'margin-top:24px;padding:16px 18px;border-radius:16px;border:1px solid var(--border);background:var(--surface);box-shadow:var(--shadow-sm);font-size:12.5px;line-height:1.6;color:var(--text-muted);text-align:center;';
    card.innerHTML = `
      <div style="font-weight:700;color:var(--text);font-size:13.5px;margin-bottom:4px;">${APP_IDENTITY.institusi}</div>
      <div>Nama: <strong style="color:var(--text);">${APP_IDENTITY.nama}</strong> &nbsp;|&nbsp; NIM: <strong style="color:var(--text);">${APP_IDENTITY.nim}</strong></div>
      <div>Dosen Pembimbing: <strong style="color:var(--text);">${APP_IDENTITY.dosenPembimbing}</strong></div>
    `;
    mainEl.appendChild(card);
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return {
        completedMateri: Array.isArray(saved.completedMateri) ? saved.completedMateri : [],
        quizHistory: Array.isArray(saved.quizHistory) ? saved.quizHistory : [],
        dailyDoneDate: saved.dailyDoneDate || '',
        dailyTotal: Number(saved.dailyTotal) || 0
      };
    } catch {
      return { completedMateri: [], quizHistory: [], dailyDoneDate: '', dailyTotal: 0 };
    }
  }

  let progress = loadProgress();
  function saveProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  /* ===== THEME ===== */
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeIcon) themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem(THEME_KEY, theme);
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ===== NAVIGATION ===== */
  const views = document.querySelectorAll('.view');
  const navTriggers = document.querySelectorAll('[data-nav]');
  const SUBNAV_GROUPS = {
    materi: {
      parent: 'materi',
      items: [
        { id: 'materi', label: 'Modul Dasar' },
        { id: 'perpustakaan', label: 'PDF Dosen (5)' },
        { id: 'learning', label: 'Mata Kuliah & UAS' }
      ]
    },
    praktik: {
      parent: 'simulasi',
      items: [
        { id: 'simulasi', label: 'Simulasi Kantor' },
        { id: 'usaha', label: 'Usaha Saya (Rp0)' },
        { id: 'latihan', label: 'Latihan Harian' },
        { id: 'learning', label: 'Simulasi UAS' },
        { id: 'karier', label: 'Karier' }
      ]
    },
    akun: {
      parent: 'akun',
      items: [
        { id: 'akun', label: 'Profil & Backup' },
        { id: 'progres', label: 'Progres Akademik' }
      ]
    }
  };

  function getGroupForView(name) {
    if (name === 'materi' || name === 'perpustakaan') return SUBNAV_GROUPS.materi;
    if (name === 'simulasi' || name === 'usaha' || name === 'latihan' || name === 'karier' || name === 'learning') return SUBNAV_GROUPS.praktik;
    if (name === 'akun' || name === 'progres') return SUBNAV_GROUPS.akun;
    return null;
  }

  function renderSubnav(name) {
    const bar = document.getElementById('context-subnav');
    if (!bar) return;
    const group = getGroupForView(name);
    if (!group) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;
    bar.innerHTML = group.items
      .map((item) => `<button type="button" class="subnav-pill${item.id === name ? ' active' : ''}" data-subnav="${item.id}">${item.label}</button>`)
      .join('');
    bar.querySelectorAll('[data-subnav]').forEach((btn) => {
      btn.addEventListener('click', () => navigateToView(btn.dataset.subnav));
    });
  }

  function navigateToView(name) {
    views.forEach((v) => v.classList.toggle('active', v.id === `view-${name}`));
    const group = getGroupForView(name);
    const activeParent = group ? group.parent : name;
    document.querySelectorAll('.nav-link, .bnav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === activeParent);
    });
    renderSubnav(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'progres') renderProgress();
  }
  window.navigateToView = navigateToView;

  navTriggers.forEach((el) => {
    el.addEventListener('click', () => navigateToView(el.dataset.nav));
  });

  const btnJelajahi = document.getElementById('btn-jelajahi-fitur');
  if (btnJelajahi) {
    btnJelajahi.addEventListener('click', () => {
      document.getElementById('fitur-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ===== MATERI ===== */
  const materiListEl = document.getElementById('materi-list');
  const levelTabs = document.querySelectorAll('.level-tab');
  const modal = document.getElementById('materi-modal');
  let activeMateri = null;
  let currentLevel = 'semua';

  function renderMateri() {
    if (!materiListEl) return;
    const filtered = currentLevel === 'semua'
      ? MATERI_DATA
      : MATERI_DATA.filter((m) => m.level === currentLevel);

    materiListEl.innerHTML = '';
    filtered.forEach((m) => {
      const done = progress.completedMateri.includes(m.id);
      const card = document.createElement('article');
      card.className = 'materi-card';
      card.innerHTML = `
        <div class="materi-top">
          <span class="pill-level ${m.level}">${m.level}</span>
          <span class="status-pill ${done ? 'done' : ''}">${done ? '✓ Selesai' : 'Belum'}</span>
        </div>
        <h3>${m.title}</h3>
        <p>${m.summary}</p>
      `;
      card.addEventListener('click', () => openMateriModal(m));
      materiListEl.appendChild(card);
    });
  }

  function openMateriModal(m) {
    activeMateri = m;
    document.getElementById('modal-materi-level').className = `pill-level ${m.level}`;
    document.getElementById('modal-materi-level').textContent = m.level;
    document.getElementById('modal-materi-title').textContent = m.title;
    document.getElementById('modal-materi-body').innerHTML = m.body;
    const done = progress.completedMateri.includes(m.id);
    document.getElementById('btn-toggle-complete').textContent = done ? 'Batal Selesai' : 'Tandai Selesai';
    modal.hidden = false;
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => { modal.hidden = true; });
  });

  document.getElementById('btn-toggle-complete')?.addEventListener('click', () => {
    if (!activeMateri) return;
    const idx = progress.completedMateri.indexOf(activeMateri.id);
    if (idx === -1) progress.completedMateri.push(activeMateri.id);
    else progress.completedMateri.splice(idx, 1);
    saveProgress();
    renderMateri();
    renderProgress();
    modal.hidden = true;
  });

  document.getElementById('btn-ask-ai-materi')?.addEventListener('click', () => {
    if (!activeMateri) return;
    modal.hidden = true;
    if (window.askGuruAI) {
      window.askGuruAI(`Jelaskan materi "${activeMateri.title}" secara sederhana beserta contoh transaksi dan 1 latihan singkat.`);
    }
  });

  levelTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      levelTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentLevel = tab.dataset.level;
      renderMateri();
    });
  });

  /* ===== TANTANGAN HARIAN ===== */
  function renderDaily() {
    const doneToday = progress.dailyDoneDate === todayStr();
    const badge = document.getElementById('daily-status-badge');
    const qText = document.getElementById('daily-question-text');
    const optsEl = document.getElementById('daily-options');
    const fbEl = document.getElementById('daily-feedback');
    const homeTitle = document.getElementById('home-daily-title');
    if (!qText || !optsEl) return;

    qText.textContent = DAILY_QUESTION.q;
    badge.textContent = doneToday ? '✓ Selesai Hari Ini' : 'Belum Selesai';
    badge.className = `status-pill ${doneToday ? 'done' : ''}`;
    if (homeTitle) homeTitle.textContent = doneToday ? 'Mantap! Tantangan hari ini selesai' : 'Siap selesaikan 1 soal hari ini?';

    optsEl.innerHTML = '';
    fbEl.hidden = true;

    DAILY_QUESTION.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.disabled = doneToday;
      if (doneToday && i === DAILY_QUESTION.answer) btn.classList.add('correct');
      btn.addEventListener('click', () => {
        if (progress.dailyDoneDate === todayStr()) return;
        const isCorrect = i === DAILY_QUESTION.answer;
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
        if (!isCorrect) optsEl.children[DAILY_QUESTION.answer].classList.add('correct');
        Array.from(optsEl.children).forEach((b) => { b.disabled = true; });
        fbEl.hidden = false;
        fbEl.innerHTML = `<strong>${isCorrect ? 'Benar!' : 'Kurang tepat.'}</strong> ${DAILY_QUESTION.explain}`;
        progress.dailyDoneDate = todayStr();
        progress.dailyTotal += 1;
        saveProgress();
        badge.textContent = '✓ Selesai Hari Ini';
        badge.className = 'status-pill done';
        renderProgress();
      });
      optsEl.appendChild(btn);
    });
  }

  /* ===== KUIS INTERAKTIF ===== */
  let quizIndex = 0;
  let quizScore = 0;
  let answered = false;

  const qArea = document.getElementById('quiz-area');
  const qResult = document.getElementById('quiz-result');
  const qProgText = document.getElementById('quiz-progress-text');
  const qScoreLive = document.getElementById('quiz-score-live');
  const qBarFill = document.getElementById('quiz-bar-fill');
  const qTopic = document.getElementById('quiz-topic-badge');
  const qText = document.getElementById('quiz-question');
  const qOpts = document.getElementById('quiz-options');
  const qFb = document.getElementById('quiz-feedback');
  const btnNext = document.getElementById('btn-next-question');

  function renderQuizQuestion() {
    const item = QUIZ_QUESTIONS[quizIndex];
    answered = false;
    qArea.hidden = false;
    qResult.hidden = true;
    btnNext.hidden = true;
    qFb.hidden = true;

    qProgText.textContent = `Soal ${quizIndex + 1} dari ${QUIZ_QUESTIONS.length}`;
    qScoreLive.textContent = String(quizScore);
    qBarFill.style.width = `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    qTopic.className = `pill-level ${item.topic}`;
    qTopic.textContent = item.topic;
    qText.textContent = item.q;
    qOpts.innerHTML = '';

    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectAnswer(i, btn));
      qOpts.appendChild(btn);
    });
  }

  function selectAnswer(idx, btn) {
    if (answered) return;
    answered = true;
    const item = QUIZ_QUESTIONS[quizIndex];
    const ok = idx === item.answer;
    if (ok) quizScore += 1;
    qScoreLive.textContent = String(quizScore);

    btn.classList.add(ok ? 'correct' : 'wrong');
    if (!ok) qOpts.children[item.answer].classList.add('correct');
    Array.from(qOpts.children).forEach((b) => { b.disabled = true; });

    qFb.hidden = false;
    qFb.innerHTML = `<strong>${ok ? 'Benar!' : 'Belum tepat.'}</strong> ${item.explain}`;
    btnNext.textContent = quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Lihat Hasil' : 'Soal Berikutnya';
    btnNext.hidden = false;
  }

  btnNext?.addEventListener('click', () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      quizIndex += 1;
      renderQuizQuestion();
    } else {
      const pct = Math.round((quizScore / QUIZ_QUESTIONS.length) * 100);
      progress.quizHistory.unshift({
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        score: quizScore,
        total: QUIZ_QUESTIONS.length,
        percent: pct
      });
      progress.quizHistory = progress.quizHistory.slice(0, 20);
      saveProgress();
      renderProgress();

      qArea.hidden = true;
      qResult.hidden = false;
      document.getElementById('result-title').textContent = `Skor Kamu: ${pct}%`;
      document.getElementById('result-desc').textContent = `Kamu menjawab benar ${quizScore} dari ${QUIZ_QUESTIONS.length} soal.`;
    }
  });

  document.getElementById('btn-restart-quiz')?.addEventListener('click', () => {
    quizIndex = 0;
    quizScore = 0;
    renderQuizQuestion();
  });

  /* ===== PROGRES ===== */
  function renderProgress() {
    const modulDone = progress.completedMateri.length;
    const modulTotal = MATERI_DATA.length;
    document.getElementById('stat-modul').textContent = `${modulDone} / ${modulTotal}`;
    document.getElementById('bar-modul').style.width = `${Math.round((modulDone / modulTotal) * 100)}%`;

    const totalQuiz = progress.quizHistory.length;
    document.getElementById('stat-total-quiz').textContent = String(totalQuiz);
    const avg = totalQuiz
      ? Math.round(progress.quizHistory.reduce((s, r) => s + r.percent, 0) / totalQuiz)
      : 0;
    document.getElementById('stat-avg-score').textContent = `${avg}%`;
    document.getElementById('stat-daily').textContent = String(progress.dailyTotal);

    const listEl = document.getElementById('quiz-history-list');
    if (!listEl) return;
    if (totalQuiz === 0) {
      listEl.innerHTML = '<div class="history-empty">Belum ada riwayat latihan. Selesaikan kuis di menu Latihan!</div>';
      return;
    }
    listEl.innerHTML = progress.quizHistory
      .map(
        (h) => `
        <div class="history-item">
          <div>
            <strong>Skor ${h.percent}%</strong>
            <div style="font-size:11.5px;color:var(--text-subtle)">${h.score}/${h.total} benar</div>
          </div>
          <span style="font-size:12px;color:var(--text-subtle)">${h.date}</span>
        </div>`
      )
      .join('');
  }

  document.getElementById('btn-reset-progres')?.addEventListener('click', () => {
    if (!confirm('Yakin ingin menghapus seluruh progres belajar & riwayat kuis dasar?')) return;
    progress = { completedMateri: [], quizHistory: [], dailyDoneDate: '', dailyTotal: 0 };
    saveProgress();
    renderMateri();
    renderDaily();
    renderProgress();
  });

  renderMateri();
  renderDaily();
  renderQuizQuestion();
  renderProgress();
  renderAcademicIdentity();
})();
