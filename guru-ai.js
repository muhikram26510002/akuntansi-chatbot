(function () {
  const AI_CONFIG = {
    // Otomatis mengarah ke backend Netlify Functions (netlify/functions/chat.js)
    endpoint: '/.netlify/functions/chat',
    chatStorageKey: 'akuntansi_ai_chat_history',
    // Ganti sesuai nama key localStorage utama di script.js kamu
    dataStorageKey: 'akuntansi_ai_v2_data',
    maxHistorySent: 10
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
  let chatHistory = [];
  try {
    const saved = JSON.parse(localStorage.getItem(AI_CONFIG.chatStorageKey) || '[]');
    if (Array.isArray(saved)) chatHistory = saved;
  } catch (e) {
    chatHistory = [];
  }

  function saveHistory() {
    try {
      localStorage.setItem(AI_CONFIG.chatStorageKey, JSON.stringify(chatHistory.slice(-40)));
    } catch (e) {
      // Abaikan jika penyimpanan penuh
    }
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendBubble(sender, text) {
    const div = document.createElement('div');
    div.className = `ai-bubble ${sender}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    scrollToBottom();
    return div;
  }

  function renderHistory() {
    messagesEl.innerHTML = '';
    if (chatHistory.length === 0) {
      appendBubble(
        'bot',
        'Halo! Mau bahas soal Pengantar Akuntansi atau cek catatan transaksi Rini Bakehouse?'
      );
      return;
    }
    chatHistory.forEach((item) => {
      appendBubble(item.role === 'user' ? 'user' : 'bot', item.text);
    });
  }

  function getAccountingContext() {
    try {
      const raw = localStorage.getItem(AI_CONFIG.dataStorageKey);
      if (!raw) {
        return 'Belum ada data transaksi terbaca (pastikan dataStorageKey cocok dengan script.js).';
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return JSON.stringify(parsed.slice(-15)).slice(0, 3500);
      }
      if (parsed && typeof parsed === 'object') {
        const list = parsed.journals || parsed.jurnal || parsed.entries || parsed.transaksi;
        if (Array.isArray(list)) {
          return JSON.stringify({
            usaha: parsed.businessName || parsed.namaUsaha || 'Rini Bakehouse',
            jumlahTransaksi: list.length,
            transaksiTerakhir: list.slice(-15)
          }).slice(0, 3500);
        }
        return JSON.stringify(parsed).slice(0, 3500);
      }
      return String(raw).slice(0, 1500);
    } catch (e) {
      return 'Data transaksi tidak dapat dibaca.';
    }
  }

  function offlineFallback(question) {
    const q = question.toLowerCase();
    if (q.includes('debit') || q.includes('kredit')) {
      return 'Pengingat cepat (mode offline):\n• Aset, Beban, Prive: bertambah di Debit (+), berkurang di Kredit (-).\n• Liabilitas, Modal, Pendapatan: bertambah di Kredit (+), berkurang di Debit (-).';
    }
    return 'Koneksi internet terputus, jadi Guru AI online belum bisa menjawab. Fitur jurnal, siklus, dan laporan lokal tetap berjalan normal.';
  }

  function setBusy(busy, label) {
    isBusy = busy;
    inputEl.disabled = busy;
    sendBtn.disabled = busy;
    quickPromptBtns.forEach((btn) => {
      btn.disabled = busy;
    });
    if (statusEl && label) statusEl.textContent = label;
  }

  async function sendMessage(text) {
    const cleanText = String(text || '').trim();
    if (isBusy || !cleanText) return;

    appendBubble('user', cleanText);
    inputEl.value = '';
    setBusy(true, 'Menjawab...');

    if (window.location.protocol === 'file:') {
      const tip = cleanText.toLowerCase().includes('debit') || cleanText.toLowerCase().includes('kredit')
        ? `\n\n${offlineFallback(cleanText)}`
        : '';
      appendBubble(
        'bot',
        `Sedang dibuka lewat file lokal/TrebEdit. Fitur chat online Guru AI baru aktif saat aplikasi dibuka lewat link Netlify kamu.${tip}`
      );
      setBusy(false, 'Preview lokal');
      return;
    }

    if (!navigator.onLine) {
      const reply = offlineFallback(cleanText);
      appendBubble('bot', reply);
      chatHistory.push({ role: 'user', text: cleanText }, { role: 'model', text: reply });
      saveHistory();
      setBusy(false, 'Mode offline');
      return;
    }

    const loadingBubble = appendBubble('bot', 'Sedang berpikir...');

    try {
      const res = await fetch(AI_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanText,
          history: chatHistory.slice(-AI_CONFIG.maxHistorySent),
          context: getAccountingContext()
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data && data.error) || `HTTP ${res.status}`);
      }

      const reply = (data && data.reply) || 'Maaf, belum ada balasan dari server AI.';
      loadingBubble.textContent = reply;
      scrollToBottom();
      chatHistory.push({ role: 'user', text: cleanText }, { role: 'model', text: reply });
      saveHistory();
      setBusy(false, 'Siap bantu belajar & cek transaksi');
    } catch (err) {
      loadingBubble.textContent = `Gagal terhubung ke Guru AI (${err.message}). Pastikan dibuka lewat link Netlify dan variabel GEMINI_API_KEY serta GEMINI_MODEL sudah diatur lalu di-redeploy.`;
      scrollToBottom();
      setBusy(false, 'Gagal terhubung');
    }
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });

  quickPromptBtns.forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.prompt));
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (isBusy) return;
      chatHistory = [];
      saveHistory();
      renderHistory();
      if (statusEl) statusEl.textContent = 'Riwayat dibersihkan';
    });
  }

  renderHistory();
})();
