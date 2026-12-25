(function () {
  const isNetlify = typeof window !== 'undefined' && window.location && window.location.hostname.includes('netlify.app');
  const AI_CONFIG = {
    endpoint: isNetlify ? '/.netlify/functions/chat' : '/api/chat',
    legacyChatKey: 'akuntansi_ai_chat_history',
    sessionsKey: 's3rvox_ai_sessions_v4',
    activeSessionKey: 's3rvox_ai_active_session_v4',
    offlineQueueKey: 's3rvox_ai_offline_queue_v4',
    progressKey: 'akuntansi_ai_progress_v1',
    uasProgressKey: 's3rvox_uas_progress_v2',
    simStorageKey: 's3rvox_simulasi_celebes_v1',
    usahaStorageKey: 's3rvox_usaha_mandiri_v1',
    maxSessions: 20,
    maxMessagesPerSession: 60,
    maxHistorySent: 12,
    summarizeThreshold: 14,
    sendDebounceMs: 500
  };

  // ====== 1. SAFE STORAGE & HELPERS ======
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Abaikan jika quota storage penuh
    }
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function nowTime() {
    try {
      return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  // Normalisasi singkatan, bahasa santai, & typo ringan Indonesia
  const SLANG_MAP = {
    gmn: 'gimana', gmna: 'gimana', gmana: 'gimana', bgmn: 'bagaimana', bagaimn: 'bagaimana',
    yg: 'yang', dgn: 'dengan', dng: 'dengan', dg: 'dengan',
    gak: 'tidak', ga: 'tidak', gk: 'tidak', nda: 'tidak', ndak: 'tidak', g: 'tidak',
    cth: 'contoh', cntoh: 'contoh', cthnya: 'contohnya', cntohnya: 'contohnya',
    akt: 'akuntansi', akuntnasi: 'akuntansi', akuntasi: 'akuntansi', akntnsi: 'akuntansi',
    jrnl: 'jurnal', jurnl: 'jurnal', jml: 'jumlah',
    dbt: 'debit', debet: 'debit', krdt: 'kredit', krdit: 'kredit',
    prptual: 'perpetual', prptl: 'perpetual', prdik: 'periodik', prdk: 'periodik',
    bngung: 'bingung', lnjt: 'lanjut', lnjut: 'lanjut', tlg: 'tolong', tlng: 'tolong',
    mksh: 'makasih', mksih: 'makasih', tks: 'terima kasih', thx: 'terima kasih', trms: 'terima kasih',
    bs: 'bisa', bsa: 'bisa', knp: 'kenapa', knpa: 'kenapa',
    dmn: 'dimana', dmana: 'dimana', apa2: 'apa', bgt: 'banget', bgtu: 'begitu',
    slmt: 'selamat', pg: 'pagi', mlm: 'malam', sng: 'siang',
    kbr: 'kabar', skrg: 'sekarang', udh: 'sudah', uda: 'sudah', sdg: 'sedang',
    bls: 'balas', tny: 'tanya', pgn: 'pengen', pengin: 'pengen', mau: 'mau',
    utk: 'untuk', u: 'untuk', dr: 'dari', jd: 'jadi', jdi: 'jadi',
    klo: 'kalau', kl: 'kalau', klu: 'kalau', klw: 'kalau',
    tp: 'tapi', tpi: 'tapi', sy: 'saya', ak: 'aku', km: 'kamu',
    bljr: 'belajar', blajar: 'belajar', ngerjain: 'mengerjakan',
    sederhna: 'sederhana', simpell: 'simpel', smpl: 'simpel'
  };

  function normalizeText(text) {
    const raw = String(text || '')
      .toLowerCase()
      .replace(/[?!.,;:"'()[\]{}]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return '';
    return raw
      .split(' ')
      .map((w) => SLANG_MAP[w] || w)
      .join(' ');
  }

  function tokenize(text) {
    const stop = new Set([
      'yang', 'dan', 'atau', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'ini', 'itu',
      'apa', 'apakah', 'gimana', 'bagaimana', 'bisa', 'mau', 'saya', 'aku', 'kamu', 'ya',
      'dong', 'nih', 'sih', 'kak', 'min', 'tolong', 'jelaskan', 'jelasin', 'tentang', 'soal',
      'adalah', 'cara', 'itu', 'tidak', 'ada', 'kalo', 'kalau', 'jadi', 'aja', 'saja'
    ]);
    return normalizeText(text)
      .split(' ')
      .filter((w) => w.length >= 2 && !stop.has(w));
  }

  // ====== 2. INTENT CLASSIFIER (11 CATEGORIES) & ADAPTIVE DEPTH ======
  function classifyQuery(text, session) {
    const raw = String(text || '').trim();
    const norm = normalizeText(raw);
    const words = norm ? norm.split(' ') : [];

    // Deteksi permintaan tingkat kedalaman
    const wantsSimple = /\b(sederhana|singkat|simpel|gampang|ringkas|mudah dipahami|bahasa awam|poin inti)\b/.test(norm);
    const wantsExample = /\b(contoh|contohnya|ilustrasi|studi kasus|misal|misalnya)\b/.test(norm);
    const wantsDeep = /\b(mendalam|lengkap|detail|secara lengkap|versi lengkap|analisis lengkap|uraikan|penjelasan penuh|komprehensif|sistematis)\b/.test(norm);
    const wantsContinue = /^(lanjut|lanjutkan|terus|terusin|berikutnya|next|selanjutnya|lagi|tambah|tambahan)$/.test(norm) ||
      /\b(jelaskan lebih lanjut|jelasin lagi|lanjut pembahasan|lebih lanjut|lanjutin)\b/.test(norm);
    const wantsWhy = /^(kenapa|mengapa|kok bisa|alasan|alasannya|maksudnya|artinya|apa maksudnya|kok begitu)$/.test(norm) ||
      /\b(kenapa begitu|maksudnya gimana|kok bisa gitu)\b/.test(norm);
    const wantsHow = /^(gimana caranya|bagaimana caranya|caranya gimana|caranya|langkahnya|step by step)$/.test(norm);

    const hasPrevTopic = Boolean(session && (session.topic || session.lastChapterId || (session.messages && session.messages.length >= 2)));
    const isFollowUp = hasPrevTopic && (
      wantsContinue ||
      wantsWhy ||
      wantsHow ||
      (words.length <= 5 && (wantsSimple || wantsExample || wantsDeep || /^bagian\s+\w+/.test(norm) || /\b(itu|nya|tadi|tersebut|yang itu)\b/.test(norm)))
    );

    // 1. Percakapan santai / sapaan
    const greetingRe = /\b(halo|hai|hello|hi|hei|hey|assalamualaikum|assalamu|pagi|siang|sore|malam|apa kabar|kabar kamu|lagi apa|terima kasih|makasih|thanks|oke|ok|sip|siap|mantap|keren|lucu|hehe|haha|wkwk|capek|cape|lelah|pusing|ngantuk|gabut|bosan|semangat|selamat tinggal|dadah|bye)\b/;
    const hasAcademicWord = /\b(akuntansi|debit|kredit|jurnal|neraca|laporan|hpp|persediaan|perpetual|periodik|fisik|penyusutan|depresiasi|rekonsiliasi|opname|ekonomi|inflasi|pdb|permintaan|penawaran|pasar|bisnis|pemasaran|manajemen|modal|usaha|ppkn|pancasila|uud|konstitusi|negara|hukum|demokrasi|hak|kewajiban|muamalah|riba|gharar|akad|ijarah|murabahah|syariah|islam|mudharabah|musyarakah|uas|quiz|kuis|latihan|tugas|makalah|presentasi|buku besar|aset|liabilitas|ekuitas|piutang|utang|kas|coa|laba rugi|arus kas)\b/.test(norm);

    let intent = 'general';
    if (!hasAcademicWord && (greetingRe.test(norm) || /^(iya|ya|tidak|nggak|oh|ohh|hm+|hmm+|yup|sip|oke deh|baik|baik nih|lumayan|alhamdulillah)$/.test(norm))) {
      intent = 'casual';
    } else if (/\b(latihan|kuis|quiz|contoh soal|kasih soal|beri soal|buatkan soal|uji pemahaman|benar salah|pilihan ganda)\b/.test(norm)) {
      intent = 'latihan';
    } else if (/\b(pdf dosen|materi dosen|buku materi|bank soal|modul|silabus|dokumen dosen|materi uas|perpustakaan|bab \d+)\b/.test(norm)) {
      intent = 'materi';
    } else if (/\b(tugas|pr|makalah|essay|esai|paper|kerjakan|bantu kerjakan|koreksi jawaban|periksa jawaban|review jawaban)\b/.test(norm)) {
      intent = 'tugas';
    } else if (/\b(muamalah|riba|gharar|maysir|akad|ijarah|murabahah|mudharabah|musyarakah|syariah|islam|fiqih|fikih|zakat|wakaf|halal)\b/.test(norm)) {
      intent = 'muamalah';
    } else if (/\b(ppkn|pancasila|uud|konstitusi|kewarganegaraan|demokrasi|nkri|ham|hukum|negara|bhinneka|sila)\b/.test(norm)) {
      intent = 'ppkn';
    } else if (/\b(ekonomi|inflasi|deflasi|pdb|gdp|mikro|makro|permintaan|penawaran|elastisitas|monopoli|monopolistik|oligopoli|pasar|suku bunga|kebijakan moneter|fiskal)\b/.test(norm)) {
      intent = 'ekonomi';
    } else if (/\b(bisnis|usaha|umkm|pemasaran|marketing|brand|branding|pelanggan|strategi|penjualan|omzet|pricing|kompetitor|business plan|wirausaha)\b/.test(norm)) {
      intent = 'bisnis';
    } else if (/\b(analisis|analisa|pecahkan|solusi|bandingkan|perbandingan|perbedaan|bedanya|evaluasi|studi kasus|mengapa|masalah)\b/.test(norm) && hasAcademicWord) {
      intent = 'analisis';
    } else if (/\b(akuntansi|debit|kredit|jurnal|neraca|laporan keuangan|hpp|cogs|persediaan|perpetual|periodik|fisik|penyusutan|depresiasi|rekonsiliasi|cash opname|opname|buku besar|aset|aktiva|liabilitas|utang|ekuitas|modal|piutang|beban|pendapatan|prive|coa|saldo normal|penyesuaian|penutup|ikhtisar|nusantara niaga|andalas jaya|celebes|rini bakehouse|usaha saya|usaha mandiri|tutup buku|transaksi|laba rugi|arus kas|perubahan modal)\b/.test(norm)) {
      intent = 'akuntansi';
    }

    // Jika follow-up, warisi kategori topik sesi sebelumnya bila intent saat ini terlalu umum
    if (isFollowUp && intent === 'general' && session && session.lastIntent && session.lastIntent !== 'casual') {
      intent = session.lastIntent;
    }

    // Tentukan tingkat jawaban adaptif (short / medium / deep)
    let depth = 'medium';
    if (wantsDeep) {
      depth = 'deep';
    } else if (wantsSimple || intent === 'casual' || (intent === 'general' && words.length <= 7)) {
      depth = 'short';
    } else if (intent === 'materi' || intent === 'analisis') {
      depth = words.length <= 6 && !wantsDeep ? 'medium' : 'deep';
    } else if (words.length <= 5 && !wantsExample && !isFollowUp) {
      depth = 'short';
    }

    return {
      intent,
      depth,
      norm,
      words,
      isFollowUp,
      wantsSimple,
      wantsExample,
      wantsDeep,
      wantsContinue,
      wantsWhy,
      wantsHow
    };
  }

  // ====== 3. APP DATA & LECTURER MATERIAL RETRIEVAL ======
  function getCurriculumChapters() {
    const courses = (typeof window !== 'undefined' && Array.isArray(window.S3RVOX_CURRICULUM))
      ? window.S3RVOX_CURRICULUM
      : [];
    const list = [];
    courses.forEach((c) => {
      (c.chapters || []).forEach((ch) => {
        list.push({
          ...ch,
          courseTitle: c.title || ch.course || '',
          courseCode: c.code || ''
        });
      });
    });
    return list;
  }

  function findChapterById(id) {
    if (!id) return null;
    return getCurriculumChapters().find((ch) => ch.id === id) || null;
  }

  function searchCurriculum(queryText, preferredChapterId = null) {
    const chapters = getCurriculumChapters();
    if (!chapters.length) return null;
    const tokens = tokenize(queryText);
    const norm = normalizeText(queryText);
    if (!tokens.length && !preferredChapterId) return null;

    let best = null;
    let bestScore = 0;

    chapters.forEach((ch) => {
      const titleNorm = normalizeText(ch.title || '');
      const courseNorm = normalizeText(ch.courseTitle || '');
      const termsNorm = normalizeText(Array.isArray(ch.terms) ? ch.terms.join(' ') : '');
      const bodyNorm = normalizeText([
        ch.concept || '',
        ch.summary || '',
        ch.theory || '',
        ch.caseExample || ''
      ].join(' '));

      let score = 0;
      if (norm && titleNorm && (titleNorm.includes(norm) || norm.includes(titleNorm))) {
        score += 10;
      }
      tokens.forEach((t) => {
        if (titleNorm.includes(t)) score += 4;
        if (termsNorm.includes(t)) score += 3;
        if (courseNorm.includes(t)) score += 2;
        if (bodyNorm.includes(t)) score += 1;
      });

      if (preferredChapterId && ch.id === preferredChapterId && score > 0) {
        score += 2;
      }

      if (score > bestScore) {
        bestScore = score;
        best = ch;
      }
    });

    return bestScore >= 3 ? best : null;
  }

  function searchQuestionBank(queryText, chapterId = null) {
    const bank = (typeof window !== 'undefined' && Array.isArray(window.S3RVOX_QUESTION_BANK))
      ? window.S3RVOX_QUESTION_BANK
      : [];
    if (!bank.length) return null;

    if (chapterId) {
      const linked = bank.filter((q) => q.chapterId === chapterId);
      if (linked.length) return linked[Math.floor(Math.random() * linked.length)];
    }

    const tokens = tokenize(queryText);
    if (tokens.length) {
      let best = null;
      let bestScore = 0;
      bank.forEach((q) => {
        const hay = normalizeText(`${q.q || ''} ${q.explain || ''}`);
        const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
        if (score > bestScore) {
          bestScore = score;
          best = q;
        }
      });
      if (best && bestScore >= 1) return best;
    }

    return bank[0];
  }

  function getLibraryDocs() {
    const official = (typeof window !== 'undefined' && window.S3RVOX_LIBRARY && Array.isArray(window.S3RVOX_LIBRARY.OFFICIAL_DOCS))
      ? window.S3RVOX_LIBRARY.OFFICIAL_DOCS
      : [];
    const libKey = (typeof window !== 'undefined' && window.S3RVOX_LIBRARY && window.S3RVOX_LIBRARY.LIB_KEY)
      ? window.S3RVOX_LIBRARY.LIB_KEY
      : 's3rvox_dosen_library_v1';
    const userDocs = readJson(libKey, []);
    return { official, userDocs: Array.isArray(userDocs) ? userDocs : [] };
  }

  function getAppContextSnapshot(queryText, session) {
    const parts = [];
    const prog = readJson(AI_CONFIG.progressKey, {});
    if (Array.isArray(prog.completedMateri)) {
      parts.push(`Materi dasar selesai: ${prog.completedMateri.length}`);
    }
    const uas = readJson(AI_CONFIG.uasProgressKey, {});
    if (Array.isArray(uas.doneChapters)) {
      parts.push(`Bab UAS selesai: ${uas.doneChapters.length}, Skor terbaik UAS: ${uas.bestScore || 0}%`);
    }

    const sim = readJson(AI_CONFIG.simStorageKey, []);
    if (Array.isArray(sim) && sim.length > 0) {
      parts.push(`Simulasi CV Celebes: ${sim.length} transaksi (terakhir: ${sim[sim.length - 1].desc || '-'})`);
    }

    const usahaStore = readJson(AI_CONFIG.usahaStorageKey, null);
    if (usahaStore && Array.isArray(usahaStore.businesses) && usahaStore.businesses.length > 0) {
      const activeBiz = usahaStore.businesses.find((b) => b.id === usahaStore.activeId) || usahaStore.businesses[0];
      const txCount = Array.isArray(activeBiz.transactions) ? activeBiz.transactions.length : 0;
      parts.push(`Usaha Mandiri aktif: "${activeBiz.name}" (${activeBiz.type}/${activeBiz.method}), ${txCount} transaksi`);
    }

    const matchedCh = searchCurriculum(queryText, session && session.lastChapterId);
    if (matchedCh) {
      const snip = [
        `Materi cocok: "${matchedCh.title}" (${matchedCh.courseTitle})`,
        matchedCh.summary ? `Ringkasan: ${String(matchedCh.summary).slice(0, 360)}` : '',
        Array.isArray(matchedCh.formulas) && matchedCh.formulas.length ? `Rumus: ${matchedCh.formulas.slice(0, 3).join('; ')}` : '',
        matchedCh.caseExample ? `Contoh kasus: ${String(matchedCh.caseExample).slice(0, 260)}` : ''
      ].filter(Boolean).join('\n');
      parts.push(snip);
    }

    const { official } = getLibraryDocs();
    if (official.length && /\b(pdf|dosen|dokumen|sumber|materi uas|nusantara|andalas)\b/.test(normalizeText(queryText))) {
      parts.push(`Dokumen dosen tersedia (${official.length}): ${official.map((d) => `${d.name} (${d.course})`).join('; ')}`);
    }

    return parts.join('\n').slice(0, 2500);
  }

  // ====== 4. SMART LOCAL OFFLINE ENGINE (NATURAL + CONTEXTUAL) ======
  function formatChapterReply(ch, info) {
    if (!ch) return '';
    if (info.wantsExample && ch.caseExample) {
      const steps = Array.isArray(ch.solutionSteps) && ch.solutionSteps.length
        ? '\n' + ch.solutionSteps.slice(0, 4).map((s) => `- ${s}`).join('\n')
        : '';
      return `Contoh dari materi **${ch.title}**:\n${ch.caseExample}${steps}`;
    }
    if (info.wantsSimple) {
      const shortLine = ch.concept || ch.summary || ch.description || '';
      const clean = String(shortLine).split(/(?<=\.)\s+/).slice(0, 2).join(' ');
      return `Singkatnya, **${ch.title}**: ${clean}`;
    }
    if (info.wantsHow && Array.isArray(ch.solutionSteps) && ch.solutionSteps.length) {
      return `Langkah **${ch.title}**:\n${ch.solutionSteps.slice(0, 5).map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
    }
    if (info.depth === 'short') {
      const core = ch.summary || ch.concept || ch.description || '';
      return `**${ch.title}**: ${String(core).split(/(?<=\.)\s+/).slice(0, 2).join(' ')}`;
    }
    if (info.depth === 'deep') {
      const blocks = [`**${ch.title}** (${ch.courseTitle})`];
      if (ch.theory) blocks.push(ch.theory);
      else if (ch.concept) blocks.push(ch.concept);
      if (Array.isArray(ch.formulas) && ch.formulas.length) {
        blocks.push('**Rumus penting:**\n' + ch.formulas.map((f) => `- \`${f}\``).join('\n'));
      }
      if (ch.caseExample) blocks.push(`**Contoh:** ${ch.caseExample}`);
      if (Array.isArray(ch.commonMistakes) && ch.commonMistakes.length) {
        blocks.push('**Sering keliru:** ' + ch.commonMistakes[0]);
      }
      return blocks.join('\n\n');
    }

    // Medium (default)
    const core = ch.summary || ch.concept || ch.description || '';
    const formulaLine = Array.isArray(ch.formulas) && ch.formulas.length
      ? `\nRumus: \`${ch.formulas[0]}\``
      : '';
    return `**${ch.title}** — ${core}${formulaLine}\nMau lanjut lihat contoh kasusnya atau dibuat lebih sederhana?`;
  }

  function localKnowledgeBase(norm, info, session) {
    // Obrolan santai & salam natural
    if (info.intent === 'casual') {
      if (/\b(apa kabar|kabar kamu|gimana kabar|kabarnya)\b/.test(norm)) {
        return { reply: 'Halo! Baik nih. Kamu sendiri bagaimana? Ada yang ingin kita bahas?', topic: session?.topic || '' };
      }
      if (/\b(assalamualaikum|assalamu)\b/.test(norm)) {
        return { reply: 'Waalaikumsalam! Apa kabar hari ini? Mau ngobrol santai atau bahas materi kuliah?', topic: session?.topic || '' };
      }
      if (/\b(selamat pagi|pagi)\b/.test(norm)) {
        return { reply: 'Pagi! Semangat hari ini. Lagi mau bahas apa nih?', topic: session?.topic || '' };
      }
      if (/\b(selamat siang|siang)\b/.test(norm)) {
        return { reply: 'Siang! Ada yang mau ditanyakan atau didiskusikan?', topic: session?.topic || '' };
      }
      if (/\b(selamat sore|sore)\b/.test(norm)) {
        return { reply: 'Sore! Gimana harimu sejauh ini? Mau santai dulu atau bahas sesuatu?', topic: session?.topic || '' };
      }
      if (/\b(selamat malam|malam)\b/.test(norm)) {
        return { reply: 'Malam! Masih semangat belajar atau lagi santai nih?', topic: session?.topic || '' };
      }
      if (/\b(halo|hai|hello|hi|hei|hey)\b/.test(norm)) {
        return { reply: 'Halo! Ada yang mau kita obrolin atau bahas hari ini?', topic: session?.topic || '' };
      }
      if (/\b(terima kasih|makasih|thanks)\b/.test(norm)) {
        return { reply: 'Sama-sama! Kalau ada yang masih mengganjal, tanya lagi saja ya.', topic: session?.topic || '' };
      }
      if (/\b(capek|cape|lelah|pusing|ngantuk)\b/.test(norm)) {
        return { reply: 'Wajar banget kalau mulai lelah. Istirahat sebentar juga penting biar fokus balik lagi. Mau rehat dulu atau bahas topik ringan saja?', topic: session?.topic || '' };
      }
      if (/\b(gabut|bosan)\b/.test(norm)) {
        return { reply: 'Kalau lagi gabut, kita bisa ngobrol santai, brainstorming ide, atau main 1 soal tebak-tebakan cepat. Mau yang mana?', topic: session?.topic || '' };
      }
      if (/\b(dadah|bye|selamat tinggal)\b/.test(norm)) {
        return { reply: 'Sip, sampai ketemu lagi! Semangat terus aktivitasnya.', topic: session?.topic || '' };
      }
      if (/\b(oke|ok|sip|siap|mantap|keren|baik|alhamdulillah)\b/.test(norm)) {
        return { reply: 'Sip! Lanjut kapan pun kamu siap ya.', topic: session?.topic || '' };
      }
      if (/\b(hehe|haha|wkwk|lucu)\b/.test(norm)) {
        return { reply: 'Hehe iya juga ya. Ada topik seru lain yang mau dibahas?', topic: session?.topic || '' };
      }
      return { reply: 'Iya nih, aku dengerin. Mau lanjut cerita atau bahas sesuatu?', topic: session?.topic || '' };
    }

    // Opini belajar akuntansi (sesuai contoh pengguna)
    if (/\b(menurutmu|pendapatmu|apakah)\b/.test(norm) && /\b(akuntansi)\b/.test(norm) && /\b(sulit|susah|ribet|gampang|mudah)\b/.test(norm)) {
      return {
        reply: 'Awalnya memang bisa terasa sulit, terutama saat memahami debit dan kredit. Tapi kalau sudah memahami logikanya, biasanya lebih mudah. Kamu sedang kesulitan di bagian mana?',
        topic: 'belajar akuntansi'
      };
    }

    // Follow-up spesifik "bagian jurnal" atau konteks jurnal
    if (/\b(bagian jurnal|jurnal)\b/.test(norm) && (session?.topic === 'belajar akuntansi' || norm === 'bagian jurnal' || norm === 'jurnal')) {
      return {
        reply: 'Oh, berarti kita fokus ke jurnal dulu. Kuncinya dua hal: tahu akun apa saja yang terpengaruh, lalu tentukan posisinya di debit atau kredit.\nMau mulai dari contoh transaksi sederhana?',
        topic: 'jurnal umum'
      };
    }

    // Follow-up umum dengan topik aktif
    if (info.isFollowUp && session && session.lastChapterId) {
      const prevCh = findChapterById(session.lastChapterId);
      if (prevCh) {
        if (info.wantsExample) {
          return {
            reply: formatChapterReply(prevCh, { ...info, wantsExample: true }),
            topic: prevCh.title,
            chapterId: prevCh.id
          };
        }
        if (info.wantsSimple) {
          return {
            reply: formatChapterReply(prevCh, { ...info, wantsSimple: true }),
            topic: prevCh.title,
            chapterId: prevCh.id
          };
        }
        if (info.wantsContinue || info.wantsDeep) {
          return {
            reply: formatChapterReply(prevCh, { ...info, depth: 'deep' }),
            topic: prevCh.title,
            chapterId: prevCh.id
          };
        }
        if (info.wantsWhy) {
          const reason = prevCh.explanation || prevCh.theory || prevCh.summary || '';
          return {
            reply: `Alasannya di **${prevCh.title}**: ${reason}`,
            topic: prevCh.title,
            chapterId: prevCh.id
          };
        }
        if (info.wantsHow) {
          return {
            reply: formatChapterReply(prevCh, { ...info, wantsHow: true }),
            topic: prevCh.title,
            chapterId: prevCh.id
          };
        }
      }
    }

    // Follow-up ringan saat topik sebelumnya tentang jurnal/debit/kredit tanpa chapterId
    if (info.isFollowUp && session && session.topic) {
      if (/jurnal/.test(session.topic) && (info.wantsExample || info.wantsContinue)) {
        return {
          reply: 'Contoh sederhana: beli peralatan Rp2.000.000 tunai.\n- **Debit:** Peralatan Rp2.000.000 (aset bertambah)\n- **Kredit:** Kas Rp2.000.000 (kas berkurang)\nTotal debit dan kredit selalu sama. Mau coba satu soal sendiri?',
          topic: 'jurnal umum'
        };
      }
      if (/debit|kredit/.test(session.topic) && info.wantsSimple) {
        return {
          reply: 'Cara gampangnya: ingat **Harta & Beban** bertambah di **Debit**. Sisanya (**Utang, Modal, Pendapatan**) bertambah di **Kredit**.',
          topic: 'debit dan kredit'
        };
      }
      if (/debit|kredit/.test(session.topic) && info.wantsExample) {
        return {
          reply: 'Misal setor modal tunai Rp5.000.000:\n- **Kas** (aset) bertambah → **Debit**\n- **Modal** (ekuitas) bertambah → **Kredit**',
          topic: 'debit dan kredit'
        };
      }
      if (/debit|kredit/.test(session.topic) && info.wantsWhy) {
        return {
          reply: 'Supaya persamaan dasar **Aset = Liabilitas + Ekuitas** tetap seimbang. Sisi kiri (aset) naik di debit, sisi kanan (liabilitas & ekuitas) naik di kredit.',
          topic: 'debit dan kredit'
        };
      }
    }

    // Latihan soal dari Question Bank
    if (info.intent === 'latihan') {
      const q = searchQuestionBank(norm, session?.lastChapterId);
      if (q) {
        const opts = (q.options || []).map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n');
        return {
          reply: `Coba soal ini ya:\n\n**${q.q}**\n${opts}\n\nKetik jawabanmu (misalnya A/B/C/D) kalau mau aku cek.`,
          topic: 'latihan soal',
          chapterId: q.chapterId || null,
          pendingQuestion: q
        };
      }
    }

    // Cek jawaban dari soal latihan terakhir
    if (session && session.pendingQuestion && /^[a-d]$/.test(norm)) {
      const q = session.pendingQuestion;
      const pick = norm.charCodeAt(0) - 97;
      const correctLetter = String.fromCharCode(65 + q.answer);
      const isRight = pick === q.answer;
      return {
        reply: isRight
          ? `Betul! Jawabannya **${correctLetter}**.\n${q.explain || ''}`
          : `Belum tepat — jawaban yang benar **${correctLetter}**.\n${q.explain || ''}`,
        topic: session.topic || 'latihan soal',
        chapterId: q.chapterId || null,
        pendingQuestion: null
      };
    }

    // Pertanyaan tentang daftar materi / PDF dosen
    if (info.intent === 'materi') {
      const { official, userDocs } = getLibraryDocs();
      const matchedDoc = official.find((d) => {
        const dn = normalizeText(`${d.name} ${d.course}`);
        return tokenize(norm).some((t) => dn.includes(t));
      });
      if (matchedDoc) {
        return {
          reply: `Materi **${matchedDoc.name}** (${matchedDoc.course}, ${matchedDoc.pages} halaman) sudah terhubung ke aplikasi.\n${matchedDoc.notes || 'Kamu bisa tanya topik di dalamnya atau buka tab Perpustakaan Materi Dosen.'}`,
          topic: matchedDoc.course
        };
      }
      if (official.length) {
        const names = official.map((d) => `- ${d.name} (${d.course})`).join('\n');
        const extra = userDocs.length ? `\nPlus ${userDocs.length} dokumen tambahan yang kamu unggah.` : '';
        return {
          reply: `Dokumen dosen yang tersimpan saat ini:\n${names}${extra}\nMau bahas yang mana?`,
          topic: 'materi dosen'
        };
      }
      return {
        reply: 'Belum ada dokumen dosen yang tersimpan untuk topik itu, jadi aku nggak mau mengarang isinya.',
        topic: 'materi dosen'
      };
    }

    // Pertanyaan tentang data Usaha Mandiri / Simulasi milik pengguna
    if (/\b(usaha saya|usaha mandiri|bisnis saya|transaksi saya|saldo saya)\b/.test(norm)) {
      const store = readJson(AI_CONFIG.usahaStorageKey, null);
      if (store && Array.isArray(store.businesses) && store.businesses.length) {
        const biz = store.businesses.find((b) => b.id === store.activeId) || store.businesses[0];
        const txCount = Array.isArray(biz.transactions) ? biz.transactions.length : 0;
        let summary = `Usaha aktifmu sekarang **${biz.name}** (${biz.type}, metode ${biz.method}) dengan **${txCount} transaksi**.`;
        if (window.S3RVOX_ENGINE && txCount > 0) {
          const cycle = window.S3RVOX_ENGINE.computeFullCycle(biz.accounts, biz.transactions, { method: biz.method });
          const rp = (n) => window.S3RVOX_ENGINE.formatRp(n);
          summary += `\nKas: ${rp(cycle.totals.kas)} | Aset: ${rp(cycle.totals.aset)} | Laba bersih: ${rp(cycle.totals.laba)}.`;
        }
        return { reply: summary, topic: biz.name };
      }
      return {
        reply: 'Kamu belum membuat profil usaha di menu **Praktik → Usaha Saya (Rp0)**. Kalau sudah ada, aku bisa bantu cek ringkasannya.',
        topic: 'usaha mandiri'
      };
    }

    // Cek kecocokan langsung ke 35 bab kurikulum resmi S3RVOX
    const ch = searchCurriculum(norm, session?.lastChapterId);
    if (ch && ['akuntansi', 'analisis', 'tugas', 'general'].includes(info.intent)) {
      return {
        reply: formatChapterReply(ch, info),
        topic: ch.title,
        chapterId: ch.id
      };
    }

    // Topik inti akuntansi singkat (jika tidak masuk bab tertentu)
    if (/\b(debit|kredit|saldo normal)\b/.test(norm)) {
      if (info.depth === 'short') {
        return {
          reply: 'Mudahnya: **Aset, Beban, Prive** bertambah di **Debit**. **Utang, Modal, Pendapatan** bertambah di **Kredit**. Mau contoh transaksinya?',
          topic: 'debit dan kredit'
        };
      }
      return {
        reply: [
          'Aturan dasarnya cukup ingat dua kelompok:',
          '- **Debit (+):** Aset, Beban, Prive, Retur/Potongan Penjualan.',
          '- **Kredit (+):** Liabilitas, Ekuitas, Pendapatan, Retur/Potongan Pembelian.',
          'Setiap transaksi wajib seimbang: total Debit = total Kredit.'
        ].join('\n'),
        topic: 'debit dan kredit'
      };
    }

    if (/\b(persamaan dasar|persamaan akuntansi)\b/.test(norm)) {
      return {
        reply: 'Rumusnya: **Aset = Liabilitas + Ekuitas**.\nContoh: setor modal tunai Rp5.000.000 membuat Kas (+) dan Modal (+) sama-sama Rp5.000.000, jadi tetap seimbang.',
        topic: 'persamaan dasar akuntansi'
      };
    }

    if (/\b(hpp|periodik|fisik|perpetual)\b/.test(norm)) {
      if (info.depth === 'short') {
        return {
          reply: '**Periodik/Fisik** menghitung HPP di akhir periode lewat akun Pembelian. **Perpetual** langsung mencatat HPP dan mengubah Persediaan setiap kali ada penjualan.',
          topic: 'periodik vs perpetual'
        };
      }
      return {
        reply: [
          'Perbedaan utamanya ada di pencatatan barang dagang:',
          '- **Periodik (Fisik):** pembelian masuk akun Pembelian; HPP dihitung akhir periode (`Persediaan Awal + Pembelian Bersih − Persediaan Akhir`).',
          '- **Perpetual:** mutasi barang langsung ke Persediaan Barang Dagang; setiap penjualan ada 2 jurnal (harga jual dan HPP).',
          'Kalau mau, aku bisa kasih contoh jurnal perbandingan untuk 1 transaksi yang sama.'
        ].join('\n'),
        topic: 'periodik vs perpetual'
      };
    }

    if (/\b(penyusutan|depresiasi|garis lurus)\b/.test(norm)) {
      return {
        reply: 'Rumus garis lurus per tahun: `(Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis`.\nUntuk bulanan, tinggal bagi 12. Jurnalnya: **Debit** Beban Penyusutan, **Kredit** Akumulasi Penyusutan.',
        topic: 'penyusutan garis lurus'
      };
    }

    if (/\b(rekonsiliasi)\b/.test(norm)) {
      return {
        reply: 'Inti rekonsiliasi bank adalah menyamakan dua sisi:\n- **Sisi Bank:** saldo rekening koran + *deposit in transit* − *outstanding check*.\n- **Sisi Buku:** saldo kas + bunga/jasa giro − biaya admin − cek kosong.\nKalau sudah sama, itu saldo kas yang benar.',
        topic: 'rekonsiliasi bank'
      };
    }

    if (/\b(opname|cash opname)\b/.test(norm)) {
      return {
        reply: 'Cash opname itu mencocokkan uang fisik di laci (per pecahan) dengan saldo Buku Kas. Kalau fisik < buku berarti kas kurang; kalau fisik > buku berarti kas lebih.',
        topic: 'cash opname'
      };
    }

    // Kategori akademik non-akuntansi: Ekonomi, Bisnis, PPKn, Muamalah Islam
    if (info.intent === 'ekonomi') {
      if (/\b(inflasi)\b/.test(norm)) {
        return { reply: 'Inflasi adalah kenaikan harga barang dan jasa secara umum dalam periode tertentu, yang membuat daya beli uang turun. Mau bahas jenis atau dampaknya?', topic: 'inflasi' };
      }
      if (/\b(permintaan|penawaran)\b/.test(norm)) {
        return { reply: 'Secara singkat: saat harga naik, jumlah permintaan cenderung turun dan jumlah penawaran cenderung naik (ceteris paribus). Titik temunya disebut harga keseimbangan.', topic: 'permintaan dan penawaran' };
      }
      if (/\b(monopolistik|pasar)\b/.test(norm)) {
        return { reply: 'Pasar persaingan monopolistik punya banyak penjual dengan produk serupa tapi terdiferensiasi (beda merek, rasa, atau kemasan), jadi tiap pelaku tetap punya ruang bersaing lewat nilai tambah.', topic: 'struktur pasar' };
      }
      return { reply: 'Topik ekonomi ini seru dibahas. Bagian spesifik apa yang lagi kamu pelajari atau butuhkan untuk tugas?', topic: 'ekonomi' };
    }

    if (info.intent === 'bisnis') {
      return { reply: 'Kalau membahas bisnis, biasanya paling cepat mulai dari 3 hal: siapa target pembelinya, masalah apa yang diselesaikan, dan gimana arus kas/marginnya. Kamu lagi bahas ide usaha atau analisis tugas?', topic: 'bisnis' };
    }

    if (info.intent === 'ppkn') {
      if (/\b(pancasila)\b/.test(norm)) {
        return { reply: 'Pancasila adalah dasar negara sekaligus pandangan hidup bangsa Indonesia dengan 5 sila yang saling berkaitan. Kamu lagi fokus ke makna sila tertentu atau implementasinya?', topic: 'PPKn - Pancasila' };
      }
      return { reply: 'Boleh, topik PPKn apa yang mau dibahas — Pancasila, UUD 1945, demokrasi, atau hak dan kewajiban warga negara?', topic: 'PPKn' };
    }

    if (info.intent === 'muamalah') {
      if (/\b(riba)\b/.test(norm)) {
        return { reply: 'Dalam muamalah Islam, riba adalah tambahan yang disyaratkan secara tidak adil dalam utang-piutang atau pertukaran barang tertentu. Mau bahas perbedaannya dengan bagi hasil atau jual beli?', topic: 'muamalah - riba' };
      }
      if (/\b(murabahah)\b/.test(norm)) {
        return { reply: 'Murabahah adalah akad jual beli dengan menyebut harga perolehan dan margin keuntungan yang disepakati bersama. Ini beda dengan pinjaman berbunga.', topic: 'muamalah - murabahah' };
      }
      return { reply: 'Di muamalah Islam, prinsip utamanya kerelaan bersama, kejelasan akad, dan terhindar dari riba/gharar. Akad atau topik apa yang lagi kamu bahas?', topic: 'muamalah Islam' };
    }

    if (info.intent === 'tugas') {
      return { reply: 'Siap, kita bisa kerjakan bareng. Coba kirim teks soal atau poin yang masih bikin bingung, nanti aku bantu uraikan langkahnya.', topic: session?.topic || 'bantuan tugas' };
    }

    // Fallback natural, singkat, tanpa mengulang status offline
    return {
      reply: 'Aku tangkap maksudmu, tapi aku butuh sedikit detail tambahan biar jawabannya pas. Bisa sebutkan topik atau bagian yang paling ingin kamu tahu?',
      topic: session?.topic || ''
    };
  }

  function buildContextSummary(messages) {
    if (!Array.isArray(messages) || messages.length <= 6) return '';
    const older = messages.slice(0, -6);
    const userPoints = older
      .filter((m) => m.role === 'user')
      .map((m) => String(m.text || '').trim().slice(0, 80))
      .filter(Boolean)
      .slice(-5);
    if (!userPoints.length) return '';
    return `Topik yang sebelumnya ditanyakan pengguna: ${userPoints.join(' | ')}`.slice(0, 900);
  }

  function getFollowUpSuggestions(intent, depth, hasChapter) {
    if (intent === 'casual' || intent === 'latihan') return [];
    const items = [];
    if (depth === 'short') {
      items.push('Jelaskan lebih lanjut', 'Berikan contoh');
    } else if (depth === 'medium') {
      items.push('Berikan contoh', 'Buat lebih sederhana', 'Versi lengkap');
    } else {
      items.push('Buat lebih sederhana', 'Lanjutkan pembahasan');
    }
    if (hasChapter && !items.includes('Latihan soal')) {
      items.push('Latihan soal');
    }
    return items.slice(0, 3);
  }

  // Export engine functions untuk pengujian otomatis (Node VM)
  if (typeof window !== 'undefined') {
    window.S3RVOX_CHAT_CORE = {
      normalizeText,
      classifyQuery,
      searchCurriculum,
      searchQuestionBank,
      localKnowledgeBase,
      buildContextSummary,
      getAppContextSnapshot
    };
  }

  // ====== 5. DOM BINDINGS & STATE (BROWSER ONLY) ======
  if (typeof document === 'undefined') return;

  const messagesEl = document.getElementById('ai-messages');
  const formEl = document.getElementById('ai-chat-form');
  const inputEl = document.getElementById('ai-input');
  const sendBtn = document.getElementById('ai-send-btn');
  const clearBtn = document.getElementById('ai-clear-btn');
  const statusEl = document.getElementById('ai-status');
  const statusDot = document.getElementById('ai-status-dot');
  const sessionsBtn = document.getElementById('ai-sessions-btn');
  const sessionsDrawer = document.getElementById('ai-sessions-drawer');
  const sessionsClose = document.getElementById('ai-sessions-close');
  const sessionsList = document.getElementById('ai-sessions-list');
  const followupBar = document.getElementById('ai-followup-bar');
  const quickPromptBtns = document.querySelectorAll('.ai-quick-prompts button');
  const modeBtns = document.querySelectorAll('.ai-mode-btn');

  if (!messagesEl || !formEl || !inputEl || !sendBtn) return;

  let isBusy = false;
  let activeMode = 'auto';
  let isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  let lastSendAt = 0;

  // Multi-session state
  let sessions = readJson(AI_CONFIG.sessionsKey, []);
  if (!Array.isArray(sessions)) sessions = [];

  // Migrasi aman dari riwayat lama (tidak menghapus data sebelumnya)
  if (sessions.length === 0) {
    const legacy = readJson(AI_CONFIG.legacyChatKey, []);
    if (Array.isArray(legacy) && legacy.length > 0) {
      sessions.push({
        id: uid('ses'),
        title: (legacy.find((m) => m.role === 'user')?.text || 'Percakapan Sebelumnya').slice(0, 36),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        topic: '',
        lastChapterId: null,
        lastIntent: 'general',
        lastDepth: 'medium',
        summary: '',
        pendingQuestion: null,
        messages: legacy.map((m) => ({
          id: uid('msg'),
          role: m.role === 'user' ? 'user' : 'model',
          text: String(m.text || ''),
          time: m.time || '',
          pendingSync: false,
          source: 'legacy'
        }))
      });
      writeJson(AI_CONFIG.sessionsKey, sessions);
    }
  }

  let activeSessionId = localStorage.getItem(AI_CONFIG.activeSessionKey) || (sessions[0] && sessions[0].id) || null;

  function createSession() {
    const ses = {
      id: uid('ses'),
      title: 'Percakapan Baru',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      topic: '',
      lastChapterId: null,
      lastIntent: 'general',
      lastDepth: 'medium',
      summary: '',
      pendingQuestion: null,
      messages: []
    };
    sessions.unshift(ses);
    sessions = sessions.slice(0, AI_CONFIG.maxSessions);
    activeSessionId = ses.id;
    persistSessions();
    return ses;
  }

  function getActiveSession() {
    let ses = sessions.find((s) => s.id === activeSessionId);
    if (!ses) ses = sessions[0] || createSession();
    activeSessionId = ses.id;
    return ses;
  }

  function persistSessions() {
    sessions.forEach((s) => {
      if (s.messages.length > AI_CONFIG.maxMessagesPerSession) {
        s.summary = buildContextSummary(s.messages);
        s.messages = s.messages.slice(-AI_CONFIG.maxMessagesPerSession);
      }
    });
    writeJson(AI_CONFIG.sessionsKey, sessions);
    try {
      localStorage.setItem(AI_CONFIG.activeSessionKey, activeSessionId || '');
    } catch {
      // Abaikan
    }
    // Sinkronkan salinan kompatibilitas ke key lama agar fitur backup lama tetap membawa chat terbaru
    const active = sessions.find((s) => s.id === activeSessionId);
    if (active) {
      writeJson(
        AI_CONFIG.legacyChatKey,
        active.messages.slice(-40).map((m) => ({ role: m.role, text: m.text, time: m.time }))
      );
    }
  }

  // Safe offline sync queue (mencegah duplikasi pesan saat kembali online)
  function enqueueOfflineMeta(sessionId, msgId, text) {
    const queue = readJson(AI_CONFIG.offlineQueueKey, []);
    const list = Array.isArray(queue) ? queue : [];
    if (list.some((item) => item.msgId === msgId)) return;
    list.push({ msgId, sessionId, text: String(text || '').slice(0, 500), createdAt: Date.now(), status: 'answered_locally' });
    writeJson(AI_CONFIG.offlineQueueKey, list.slice(-50));
  }

  function reconcileQueueOnOnline() {
    const queue = readJson(AI_CONFIG.offlineQueueKey, []);
    if (!Array.isArray(queue) || queue.length === 0) return;
    // Tandai sebagai tersinkronisasi di sisi lokal tanpa mengirim ulang / menggandakan pesan ke layar
    const updated = queue.map((item) => ({ ...item, status: 'reconciled', reconciledAt: Date.now() }));
    writeJson(AI_CONFIG.offlineQueueKey, updated.slice(-50));
    sessions.forEach((s) => {
      (s.messages || []).forEach((m) => {
        if (m.pendingSync) m.pendingSync = false;
      });
    });
    persistSessions();
  }

  // Indikator status minimalis: selalu hijau #22C55E (online maupun offline)
  function pulseStatusDot() {
    if (!statusDot) return;
    statusDot.style.background = '#22C55E';
    statusDot.classList.remove('dot-sync-pulse');
    void statusDot.offsetWidth;
    statusDot.classList.add('dot-sync-pulse');
  }

  function setInternalStatus(label) {
    if (statusEl) statusEl.textContent = label;
  }

  window.addEventListener('online', () => {
    isOnline = true;
    reconcileQueueOnOnline();
    pulseStatusDot();
    setInternalStatus('Online');
  });

  window.addEventListener('offline', () => {
    isOnline = false;
    pulseStatusDot();
    setInternalStatus('Offline');
  });

  // ====== 6. UI RENDERING ======
  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function autoResizeInput() {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 110) + 'px';
  }

  function formatMessage(text) {
    const escaped = String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const inline = (str) =>
      str
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^\*])\*([^\*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');

    const lines = escaped.split('\n');
    let html = '';
    let listType = null;

    const closeList = () => {
      if (listType) {
        html += listType === 'ol' ? '</ol>' : '</ul>';
        listType = null;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line === '---') {
        closeList();
        continue;
      }

      const heading = line.match(/^#{1,3}\s+(.+)$/);
      const bullet = line.match(/^[\*\-•]\s+(.+)$/);
      const ordered = line.match(/^\d+\.\s+(.+)$/);

      if (heading) {
        closeList();
        html += `<h4>${inline(heading[1])}</h4>`;
      } else if (bullet) {
        if (listType !== 'ul') {
          closeList();
          html += '<ul>';
          listType = 'ul';
        }
        html += `<li>${inline(bullet[1])}</li>`;
      } else if (ordered) {
        if (listType !== 'ol') {
          closeList();
          html += '<ol>';
          listType = 'ol';
        }
        html += `<li>${inline(ordered[1])}</li>`;
      } else {
        closeList();
        html += `<p>${inline(line)}</p>`;
      }
    }

    closeList();
    return html || `<p>${escaped}</p>`;
  }

  function appendMessage(sender, text, timeStr, isTyping = false) {
    const row = document.createElement('div');
    row.className = `msg-row ${sender}`;

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble';

    if (isTyping) {
      bubble.innerHTML = '<div class="typing-dots" aria-label="Mengetik"><span></span><span></span><span></span></div>';
    } else if (sender === 'bot') {
      bubble.innerHTML = formatMessage(text);
    } else {
      bubble.textContent = text;
    }

    const time = document.createElement('span');
    time.className = 'msg-time';
    time.textContent = timeStr || nowTime();

    row.appendChild(bubble);
    row.appendChild(time);
    messagesEl.appendChild(row);
    scrollToBottom();
    return { row, bubble, time };
  }

  function renderFollowUps(suggestions) {
    if (!followupBar) return;
    followupBar.innerHTML = '';
    if (!suggestions || suggestions.length === 0) {
      followupBar.hidden = true;
      return;
    }
    suggestions.forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ai-followup-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => sendMessage(label));
      followupBar.appendChild(btn);
    });
    followupBar.hidden = false;
  }

  function renderHistory() {
    const ses = getActiveSession();
    messagesEl.innerHTML = '';
    renderFollowUps([]);
    if (!ses.messages || ses.messages.length === 0) {
      appendMessage(
        'bot',
        'Halo! Ada yang ingin kita bahas hari ini?',
        nowTime()
      );
      return;
    }
    ses.messages.forEach((item) => {
      appendMessage(item.role === 'user' ? 'user' : 'bot', item.text, item.time || '');
    });
  }

  function renderSessionsDrawer() {
    if (!sessionsList) return;
    sessionsList.innerHTML = '';
    if (!sessions.length) {
      sessionsList.innerHTML = '<p style="font-size:12px;opacity:.7;margin:8px;">Belum ada riwayat percakapan.</p>';
      return;
    }
    sessions.forEach((ses) => {
      const wrap = document.createElement('div');
      wrap.className = `ai-session-item${ses.id === activeSessionId ? ' active' : ''}`;

      const meta = document.createElement('div');
      meta.className = 'ai-session-meta';
      const title = document.createElement('div');
      title.className = 'ai-session-title';
      title.textContent = ses.title || 'Percakapan Baru';
      const sub = document.createElement('div');
      sub.className = 'ai-session-sub';
      sub.textContent = `${(ses.messages || []).length} pesan`;
      meta.appendChild(title);
      meta.appendChild(sub);

      meta.addEventListener('click', () => {
        activeSessionId = ses.id;
        persistSessions();
        if (sessionsDrawer) sessionsDrawer.hidden = true;
        renderHistory();
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'ai-session-del';
      del.textContent = '✕';
      del.title = 'Hapus percakapan';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        sessions = sessions.filter((s) => s.id !== ses.id);
        if (activeSessionId === ses.id) {
          activeSessionId = sessions[0] ? sessions[0].id : createSession().id;
        }
        persistSessions();
        renderSessionsDrawer();
        renderHistory();
      });

      wrap.appendChild(meta);
      wrap.appendChild(del);
      sessionsList.appendChild(wrap);
    });
  }

  function setBusy(busy) {
    isBusy = busy;
    sendBtn.disabled = busy;
    quickPromptBtns.forEach((btn) => { btn.disabled = busy; });
  }

  function fetchWithRetry(url, options, attempt = 0) {
    return fetch(url, options).then(async (res) => {
      if ((res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) && attempt < 1) {
        await new Promise((r) => setTimeout(r, 900));
        return fetchWithRetry(url, options, attempt + 1);
      }
      return res;
    });
  }

  // ====== 7. SEND MESSAGE (ONLINE/OFFLINE TRANSPARENT) ======
  async function sendMessage(text) {
    const cleanText = String(text || '').trim();
    if (isBusy || !cleanText) return;
    const nowMs = Date.now();
    if (nowMs - lastSendAt < AI_CONFIG.sendDebounceMs) return;
    lastSendAt = nowMs;

    const ses = getActiveSession();
    const info = classifyQuery(cleanText, ses);
    const userTime = nowTime();
    const userMsgId = uid('u');

    // Update judul otomatis dari pesan bermakna pertama
    if (ses.messages.length === 0 || ses.title === 'Percakapan Baru') {
      ses.title = cleanText.length > 36 ? cleanText.slice(0, 36) + '…' : cleanText;
    }

    // Kosongkan input segera agar UX terasa responsif di Android
    inputEl.value = '';
    autoResizeInput();
    renderFollowUps([]);
    appendMessage('user', cleanText, userTime);
    setBusy(true);

    // Hitung konteks ringkasan bila riwayat panjang
    if (ses.messages.length >= AI_CONFIG.summarizeThreshold) {
      ses.summary = buildContextSummary(ses.messages);
    }

    const userRecord = { id: userMsgId, role: 'user', text: cleanText, time: userTime, pendingSync: !isOnline };
    const typing = appendMessage('bot', '', nowTime(), true);

    const finalizeReply = (replyText, meta = {}, source = 'local') => {
      const botTime = nowTime();
      typing.bubble.innerHTML = formatMessage(replyText);
      typing.time.textContent = botTime;
      scrollToBottom();

      ses.messages.push(
        userRecord,
        { id: uid('b'), role: 'model', text: replyText, time: botTime, pendingSync: source === 'local', source }
      );
      if (meta.topic) ses.topic = meta.topic;
      if (meta.chapterId !== undefined && meta.chapterId !== null) ses.lastChapterId = meta.chapterId;
      if (meta.pendingQuestion !== undefined) ses.pendingQuestion = meta.pendingQuestion;
      ses.lastIntent = info.intent;
      ses.lastDepth = info.depth;
      ses.updatedAt = Date.now();

      if (source === 'local') {
        enqueueOfflineMeta(ses.id, userMsgId, cleanText);
      }
      persistSessions();
      renderFollowUps(getFollowUpSuggestions(info.intent, info.depth, Boolean(ses.lastChapterId)));
      setBusy(false);
    };

    // Jika offline, langsung pakai mesin lokal secara natural (tanpa pesan status offline berulang)
    if (!isOnline || !navigator.onLine) {
      isOnline = false;
      const localRes = localKnowledgeBase(info.norm, info, ses);
      setTimeout(() => finalizeReply(localRes.reply, localRes, 'local'), 180);
      return;
    }

    // Jika online, kirim ke API AI dengan riwayat + ringkasan + konteks materi aplikasi
    try {
      const appContext = getAppContextSnapshot(cleanText, ses);
      const res = await fetchWithRetry(AI_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          mode: activeMode,
          depth: info.depth,
          intent: info.intent,
          topic: ses.topic || '',
          summary: ses.summary || '',
          history: ses.messages.slice(-AI_CONFIG.maxHistorySent).map((h) => ({ role: h.role, text: h.text })),
          context: appContext
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data && data.error) || `HTTP ${res.status}`);
      }

      const reply = (data && data.reply) || 'Belum ada jawaban yang muncul, coba kirim ulang ya.';
      const matchedCh = searchCurriculum(cleanText, ses.lastChapterId);
      finalizeReply(
        reply,
        {
          topic: matchedCh ? matchedCh.title : (ses.topic || info.intent),
          chapterId: matchedCh ? matchedCh.id : ses.lastChapterId
        },
        'online'
      );
    } catch {
      // Fallback mulus tanpa memenuhi chat dengan pesan error/offline teknis
      const localRes = localKnowledgeBase(info.norm, info, ses);
      finalizeReply(localRes.reply, localRes, 'local');
    }
  }

  // ====== 8. EVENT LISTENERS ======
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });

  inputEl.addEventListener('input', autoResizeInput);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputEl.value);
    }
  });

  quickPromptBtns.forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.prompt));
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeMode = btn.dataset.aiMode || 'auto';
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (isBusy) return;
      createSession();
      if (sessionsDrawer) sessionsDrawer.hidden = true;
      renderHistory();
    });
  }

  if (sessionsBtn && sessionsDrawer) {
    sessionsBtn.addEventListener('click', () => {
      const opening = sessionsDrawer.hidden;
      if (opening) renderSessionsDrawer();
      sessionsDrawer.hidden = !opening;
    });
  }

  if (sessionsClose && sessionsDrawer) {
    sessionsClose.addEventListener('click', () => {
      sessionsDrawer.hidden = true;
    });
  }

  // Kompatibilitas dengan tab Materi & Learning Center
  window.askGuruAI = function (promptText, mode) {
    if (mode) {
      activeMode = mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.aiMode === mode));
    }
    if (window.navigateToView) window.navigateToView('chat');
    setTimeout(() => sendMessage(promptText), 150);
  };

  setInternalStatus(isOnline ? 'Online' : 'Offline');
  if (statusDot) statusDot.style.background = '#22C55E';
  renderHistory();
})();
