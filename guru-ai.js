(function () {
  const isNetlify = window.location.hostname.includes('netlify.app');
  const AI_CONFIG = {
    endpoint: isNetlify ? '/.netlify/functions/chat' : '/api/chat',
    chatStorageKey: 'akuntansi_ai_chat_history',
    progressKey: 'akuntansi_ai_progress_v1',
    uasProgressKey: 's3rvox_uas_progress_v2',
    simStorageKey: 's3rvox_simulasi_celebes_v1',
    maxHistorySent: 8
  };

  const messagesEl = document.getElementById('ai-messages');
  const formEl = document.getElementById('ai-chat-form');
  const inputEl = document.getElementById('ai-input');
  const sendBtn = document.getElementById('ai-send-btn');
  const clearBtn = document.getElementById('ai-clear-btn');
  const statusEl = document.getElementById('ai-status');
  const quickPromptBtns = document.querySelectorAll('.ai-quick-prompts button');

  if (!messagesEl || !formEl || !inputEl || !sendBtn) return;

  let isBusy = false;
  let activeMode = 'tutor';
  let chatHistory = [];
  const modeBtns = document.querySelectorAll('.ai-mode-btn');

  try {
    const saved = JSON.parse(localStorage.getItem(AI_CONFIG.chatStorageKey) || '[]');
    if (Array.isArray(saved)) chatHistory = saved;
  } catch {
    chatHistory = [];
  }

  function nowTime() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function saveHistory() {
    try {
      localStorage.setItem(AI_CONFIG.chatStorageKey, JSON.stringify(chatHistory.slice(-40)));
    } catch {
      // Abaikan jika storage penuh
    }
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function formatMessage(text) {
    const escaped = String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const inline = (str) =>
      str
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');

    const lines = escaped.split('\n');
    let html = '';
    let inList = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line === '---') {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        continue;
      }

      const heading = line.match(/^#{1,3}\s+(.+)$/);
      const bullet = line.match(/^[\*\-•]\s+(.+)$/);

      if (heading) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        html += `<h4>${inline(heading[1])}</h4>`;
      } else if (bullet) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += `<li>${inline(bullet[1])}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        html += `<p>${inline(line)}</p>`;
      }
    }

    if (inList) html += '</ul>';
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

  function renderHistory() {
    messagesEl.innerHTML = '';
    if (chatHistory.length === 0) {
      appendMessage(
        'bot',
        'Halo! Saya **S3RVOX AI**. Mau belajar Pengantar Akuntansi dari nol, bahas metode fisik/perpetual, atau latihan soal hari ini?',
        nowTime()
      );
      return;
    }
    chatHistory.forEach((item) => {
      appendMessage(item.role === 'user' ? 'user' : 'bot', item.text, item.time || '');
    });
  }

  function getAccountingContext() {
    try {
      const parts = [];
      const prog = JSON.parse(localStorage.getItem(AI_CONFIG.progressKey) || '{}');
      if (Array.isArray(prog.completedMateri)) {
        parts.push(`Materi dasar selesai: ${prog.completedMateri.length}`);
      }
      const uas = JSON.parse(localStorage.getItem(AI_CONFIG.uasProgressKey) || '{}');
      if (Array.isArray(uas.doneChapters)) {
        parts.push(`Bab UAS selesai: ${uas.doneChapters.length}, Skor terbaik UAS: ${uas.bestScore || 0}%`);
      }
      const sim = JSON.parse(localStorage.getItem(AI_CONFIG.simStorageKey) || '[]');
      if (Array.isArray(sim) && sim.length > 0) {
        parts.push(`Transaksi simulasi CV Celebes: ${sim.length} entri (terakhir: ${sim[sim.length - 1].desc || '-'})`);
      }
      return parts.length ? parts.join(' | ').slice(0, 1800) : 'Belum ada progres atau transaksi lokal.';
    } catch {
      return 'Konteks belajar tidak dapat dibaca.';
    }
  }

  function setBusy(busy, label) {
    isBusy = busy;
    inputEl.disabled = busy;
    sendBtn.disabled = busy;
    quickPromptBtns.forEach((btn) => { btn.disabled = busy; });
    if (statusEl && label) statusEl.textContent = label;
  }


  function localOfflineTutor(promptText) {
    const q = String(promptText || '').toLowerCase();
    if (q.includes('debit') || q.includes('kredit') || q.includes('saldo normal')) {
      return [
        '**Mode Offline (Tutor Lokal) — Aturan Debit & Kredit**',
        '- **Aset, Beban, Prive, Retur & Potongan Penjualan:** bertambah di **Debit**, berkurang di Kredit.',
        '- **Liabilitas, Ekuitas, Pendapatan, Retur & Potongan Pembelian:** bertambah di **Kredit**, berkurang di Debit.',
        '- **Cek Keseimbangan:** setiap transaksi wajib **Total Debit = Total Kredit**.'
      ].join('\n');
    }
    if (q.includes('persamaan') || q.includes('aset =')) {
      return [
        '**Mode Offline (Tutor Lokal) — Persamaan Dasar Akuntansi**',
        '- Rumus inti: **Aset = Liabilitas + Ekuitas**.',
        '- Contoh: Setor modal tunai Rp5.000.000 → **Kas (+)** Rp5.000.000 dan **Modal (+)** Rp5.000.000.',
        '- Beli peralatan Rp2.000.000 tunai → **Peralatan (+)** dan **Kas (−)**, total Aset tetap seimbang.'
      ].join('\n');
    }
    if (q.includes('hpp') || q.includes('periodik') || q.includes('fisik') || q.includes('perpetual')) {
      return [
        '**Mode Offline (Tutor Lokal) — Periodik (Fisik) vs Perpetual**',
        '- **Periodik/Fisik:** pembelian dicatat ke akun **Pembelian**; penjualan 1 jurnal (Piutang/Kas vs Penjualan). HPP dihitung akhir periode: `Persediaan Awal + Pembelian Bersih − Persediaan Akhir`.',
        '- **Perpetual:** mutasi barang langsung ke **Persediaan Barang Dagang**; penjualan & retur dicatat **2 pasang jurnal** (harga jual & HPP/Persediaan).',
        '- Buka tab **Materi → PDF Dosen (5)** untuk studi kasus lengkap PD Nusantara Niaga.'
      ].join('\n');
    }
    if (q.includes('penyusutan') || q.includes('depresiasi') || q.includes('garis lurus')) {
      return [
        '**Mode Offline (Tutor Lokal) — Penyusutan Garis Lurus**',
        '- Rumus per tahun: `(Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis`.',
        '- Penyusutan per bulan = hasil per tahun ÷ 12.',
        '- Jurnal penyesuaian: **Debit** Beban Penyusutan | **Kredit** Akumulasi Penyusutan.'
      ].join('\n');
    }
    if (q.includes('rekonsiliasi') || q.includes('bank')) {
      return [
        '**Mode Offline (Tutor Lokal) — Rekonsiliasi Bank**',
        '- Sisi **Bank:** Saldo rekening koran + *Deposit in Transit* − *Outstanding Check*.',
        '- Sisi **Buku:** Saldo kas perusahaan + pendapatan bunga/jasa giro − biaya admin bank − cek kosong (NSF).',
        '- Keduanya harus menghasilkan **Saldo Kas Benar** yang sama. Gunakan kalkulator di **Praktik → Simulasi Kantor**.'
      ].join('\n');
    }
    if (q.includes('cash opname') || q.includes('opname')) {
      return [
        '**Mode Offline (Tutor Lokal) — Cash Opname**',
        '- Hitung seluruh fisik uang kertas & logam per pecahan, lalu bandingkan dengan saldo Buku Kas.',
        '- Jika Fisik < Buku: selisih kas kurang (cek bukti yang belum dicatat). Jika Fisik > Buku: selisih kas lebih.'
      ].join('\n');
    }
    return [
      '**Mode Offline (Tutor Lokal)**',
      'Saat ini saya menjawab secara lokal tanpa koneksi AI Cloud. Topik yang bisa langsung saya jelaskan offline: **Debit/Kredit**, **Persamaan Dasar**, **HPP (Periodik vs Perpetual)**, **Penyusutan**, **Rekonsiliasi Bank**, dan **Cash Opname**.',
      'Semua fitur **Materi**, **PDF Dosen**, **Latihan**, **Simulasi Kantor**, dan **Usaha Saya (Rp0)** tetap berjalan 100% offline.'
    ].join('\n');
  }

  function fetchWithRetry(url, options, attempt = 0) {
    return fetch(url, options).then(async (res) => {
      if ((res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) && attempt < 1) {
        await new Promise((r) => setTimeout(r, 1500));
        return fetchWithRetry(url, options, attempt + 1);
      }
      return res;
    });
  }

  let lastSendAt = 0;
  async function sendMessage(text) {
    const cleanText = String(text || '').trim();
    if (isBusy || !cleanText) return;
    const nowMs = Date.now();
    if (nowMs - lastSendAt < 3000) {
      if (statusEl) statusEl.textContent = 'Tunggu sebentar (jeda 3 detik)...';
      return;
    }
    lastSendAt = nowMs;

    const userTime = nowTime();
    appendMessage('user', cleanText, userTime);
    inputEl.value = '';
    setBusy(true, 'Mengetik...');

    if (!navigator.onLine) {
      const offlineReply = localOfflineTutor(cleanText);
      const botTime = nowTime();
      appendMessage('bot', offlineReply, botTime);
      chatHistory.push(
        { role: 'user', text: cleanText, time: userTime },
        { role: 'model', text: offlineReply, time: botTime }
      );
      saveHistory();
      inputEl.value = '';
      setBusy(false, 'Offline • Tutor Lokal');
      return;
    }

    const typing = appendMessage('bot', '', nowTime(), true);

    try {
      const res = await fetchWithRetry(AI_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          mode: activeMode,
          history: chatHistory.slice(-AI_CONFIG.maxHistorySent).map((h) => ({ role: h.role, text: h.text })),
          context: getAccountingContext()
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data && data.error) || `HTTP ${res.status}`);
      }

      const reply = (data && data.reply) || 'Belum ada jawaban dari S3RVOX AI.';
      const botTime = nowTime();
      typing.bubble.innerHTML = formatMessage(reply);
      typing.time.textContent = botTime;
      scrollToBottom();

      chatHistory.push(
        { role: 'user', text: cleanText, time: userTime },
        { role: 'model', text: reply, time: botTime }
      );
      saveHistory();
      inputEl.value = '';
      setBusy(false, 'Online (AI Cloud) • Siap membantu');
    } catch (err) {
      const fallbackReply = `**API sedang bermasalah (${err.message}).** Dialihkan otomatis ke **Tutor Lokal (Offline)**:\n\n` + localOfflineTutor(cleanText);
      typing.bubble.innerHTML = formatMessage(fallbackReply);
      typing.time.textContent = nowTime();
      scrollToBottom();
      // Kosongkan kolom input agar chat tidak terlihat macet (pesan tetap ada di riwayat)
      inputEl.value = '';
      setBusy(false, 'API bermasalah • Tutor Lokal');
    }
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });

  quickPromptBtns.forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.prompt));
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeMode = btn.dataset.aiMode || 'tutor';
      if (statusEl && !isBusy) {
        statusEl.textContent = `Online • Mode ${btn.textContent.trim()}`;
      }
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (isBusy) return;
      if (chatHistory.length > 0 && !window.confirm('Mulai percakapan baru? Riwayat chat saat ini akan dibersihkan.')) return;
      chatHistory = [];
      saveHistory();
      window.addEventListener('online', () => { if (statusEl && !isBusy) statusEl.textContent = 'Online (AI Cloud) • Siap membantu'; });
  window.addEventListener('offline', () => { if (statusEl && !isBusy) statusEl.textContent = 'Offline • Tutor Lokal'; });
  if (statusEl) statusEl.textContent = navigator.onLine ? 'Online (AI Cloud) • Siap membantu' : 'Offline • Tutor Lokal';
  renderHistory();
      if (statusEl) statusEl.textContent = navigator.onLine ? 'Online (AI Cloud) • Siap membantu' : 'Offline • Tutor Lokal';
    });
  }

  // Izinkan modul Materi mengirim pertanyaan langsung ke Guru AI
  window.askGuruAI = function (promptText, mode) {
    if (mode) {
      activeMode = mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.aiMode === mode));
    }
    if (window.navigateToView) window.navigateToView('chat');
    setTimeout(() => sendMessage(promptText), 150);
  };

  renderHistory();
})();
