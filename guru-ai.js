(function () {
  const isNetlify = window.location.hostname.includes('netlify.app');
  const AI_CONFIG = {
    endpoint: isNetlify ? '/.netlify/functions/chat' : '/api/chat',
    chatStorageKey: 'akuntansi_ai_chat_history',
    progressKey: 'akuntansi_ai_progress_v1',
    uasProgressKey: 's3rvox_uas_progress_v2',
    simStorageKey: 's3rvox_simulasi_celebes_v1',
    maxHistorySent: 6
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
        'Halo! Saya **Guru AI**. Mau belajar Pengantar Akuntansi dari nol, bahas jurnal umum, atau latihan soal hari ini?',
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

  async function sendMessage(text) {
    const cleanText = String(text || '').trim();
    if (isBusy || !cleanText) return;

    const userTime = nowTime();
    appendMessage('user', cleanText, userTime);
    inputEl.value = '';
    setBusy(true, 'Mengetik...');

    if (!navigator.onLine) {
      const offlineMsg = 'Koneksi internet terputus. Pastikan internet aktif lalu coba kirim pesan lagi.';
      appendMessage('bot', offlineMsg, nowTime());
      setBusy(false, 'Offline');
      return;
    }

    const typing = appendMessage('bot', '', nowTime(), true);

    try {
      const res = await fetch(AI_CONFIG.endpoint, {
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

      const reply = (data && data.reply) || 'Belum ada jawaban dari Guru AI.';
      const botTime = nowTime();
      typing.bubble.innerHTML = formatMessage(reply);
      typing.time.textContent = botTime;
      scrollToBottom();

      chatHistory.push(
        { role: 'user', text: cleanText, time: userTime },
        { role: 'model', text: reply, time: botTime }
      );
      saveHistory();
      setBusy(false, 'Online • Siap membantu');
    } catch (err) {
      typing.bubble.innerHTML = formatMessage(
        `Maaf, gagal terhubung ke Guru AI (${err.message}). Coba kirim ulang sebentar lagi.`
      );
      typing.time.textContent = nowTime();
      scrollToBottom();
      setBusy(false, 'Koneksi terganggu');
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
      chatHistory = [];
      saveHistory();
      renderHistory();
      if (statusEl) statusEl.textContent = 'Online • Siap membantu';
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
