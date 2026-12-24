const AI_CONFIG = {
  // Ganti ke URL Cloudflare Worker jika deploy di GitHub Pages
  endpoint: '/.netlify/functions/chat',
  chatStorageKey: 'akuntansi_ai_chat_history',
  // Sesuaikan dengan key localStorage jurnal milikmu
  journalStorageKey: 'akuntansi_ai_jurnal',
  maxHistorySent: 10
};

const messagesEl = document.getElementById('ai-messages');
const formEl = document.getElementById('ai-chat-form');
const inputEl = document.getElementById('ai-input');
const sendBtn = document.getElementById('ai-send-btn');
const clearBtn = document.getElementById('ai-clear-btn');
const statusEl = document.getElementById('ai-status');

let chatHistory = JSON.parse(localStorage.getItem(AI_CONFIG.chatStorageKey) || '[]');

function renderHistory() {
  messagesEl.innerHTML = '';
  if (chatHistory.length === 0) {
    appendBubble(
      'bot',
      'Halo! Mau bahas soal Pengantar Akuntansi atau cek catatan transaksi Rini Bakehouse hari ini?'
    );
    return;
  }
  chatHistory.forEach((item) => appendBubble(item.role === 'user' ? 'user' : 'bot', item.text));
}

function appendBubble(sender, text) {
  const div = document.createElement('div');
  div.className = `ai-bubble ${sender}`;
  div.textContent = text; // Aman dari XSS
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function saveHistory() {
  localStorage.setItem(AI_CONFIG.chatStorageKey, JSON.stringify(chatHistory));
}

function getAccountingContext() {
  try {
    const raw = localStorage.getItem(AI_CONFIG.journalStorageKey);
    if (!raw) return 'Belum ada data jurnal tersimpan di perangkat.';
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return String(raw).slice(0, 1200);
    // Kirim maksimal 15 entri terakhir agar hemat token
    return JSON.stringify(parsed.slice(-15));
  } catch {
    return 'Data jurnal tidak dapat dibaca.';
  }
}

function offlineFallback(question) {
  const q = question.toLowerCase();
  if (q.includes('debit') || q.includes('kredit')) {
    return 'Mode Offline — Pengingat cepat:\n• Aset & Beban: bertambah di Debit (+), berkurang di Kredit (-).\n• Liabilitas, Ekuitas & Pendapatan: bertambah di Kredit (+), berkurang di Debit (-).';
  }
  return 'Koneksi internet sedang terputus, jadi Guru AI online belum bisa merespons. Fitur jurnal, buku besar, dan laporan lokal tetap bisa dipakai normal.';
}

async function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  chatHistory.push({ role: 'user', text: cleanText });
  saveHistory();
  appendBubble('user', cleanText);

  inputEl.value = '';
  inputEl.disabled = true;
  sendBtn.disabled = true;

  if (!navigator.onLine) {
    const reply = offlineFallback(cleanText);
    chatHistory.push({ role: 'model', text: reply });
    saveHistory();
    appendBubble('bot', reply);
    inputEl.disabled = false;
    sendBtn.disabled = false;
    return;
  }

  const loadingBubble = appendBubble('bot', 'Sedang berpikir...');
  statusEl.textContent = 'Menjawab...';

  try {
    const res = await fetch(AI_CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: cleanText,
        history: chatHistory.slice(-AI_CONFIG.maxHistorySent, -1),
        context: getAccountingContext()
      })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const reply = data.reply || 'Maaf, belum ada balasan dari server AI.';

    loadingBubble.textContent = reply;
    chatHistory.push({ role: 'model', text: reply });
    saveHistory();
    statusEl.textContent = 'Siap bantu belajar & cek transaksi';
  } catch (err) {
    loadingBubble.textContent =
      'Server AI belum terhubung. Jika masih tes lokal di TrebEdit, pastikan endpoint backend sudah aktif.';
    statusEl.textContent = 'Endpoint belum aktif';
  } finally {
    inputEl.disabled = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }
}

formEl.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage(inputEl.value);
});

document.querySelectorAll('.ai-quick-prompts button').forEach((btn) => {
  btn.addEventListener('click', () => sendMessage(btn.dataset.prompt));
});

clearBtn.addEventListener('click', () => {
  chatHistory = [];
  saveHistory();
  renderHistory();
});

renderHistory();
