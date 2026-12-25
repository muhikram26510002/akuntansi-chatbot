// Rate limiter ringan per instance serverless (perlindungan dasar terhadap spam)
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQ = 25;
const ipBuckets = new Map();

function isRateLimited(req) {
  const fwd = req.headers['x-forwarded-for'] || '';
  const ip = String(fwd).split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = ipBuckets.get(ip);

  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    ipBuckets.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX_REQ) {
    return true;
  }
  return false;
}

const MODE_PROMPTS = {
  auto: 'MODE OTOMATIS: Sesuaikan gaya bicara dengan maksud pengguna. Jika santai/sapaan, jawab hangat dan singkat seperti teman ngobrol. Jika akademik/tugas, jawab terstruktur, jelas, dan langsung ke inti.',
  dosen: 'MODE DOSEN: Jelaskan materi perkuliahan secara sistematis, akademis, dan akurat sesuai prinsip Indonesia (SAK/EMKM atau dokumen dosen bila tersedia). Sertakan konsep inti, rumus bila ada, dan ringkasan.',
  tutor: 'MODE TUTOR: Ajari dengan bahasa Indonesia sederhana, sabar, dan bertahap. Gunakan contoh konkret seperlunya tanpa menggurui atau terlalu panjang.',
  koreksi: 'MODE KOREKSI: Periksa jawaban pengguna langkah demi langkah. Sebutkan bagian yang sudah benar, tunjukkan letak kesalahan beserta alasannya, lalu beri perbaikan yang jelas. Jika data kurang lengkap, katakan jujur.',
  latihan: 'MODE LATIHAN: Buat 1–3 soal latihan sesuai topik yang diminta beserta petunjuk singkat tanpa membocorkan kunci sebelum diminta.',
  ujian: 'MODE UJIAN: Bertindak sebagai penguji UAS. Berikan soal simulasi bertahap atau evaluasi jawaban dengan standar penilaian akademik yang jelas.',
  karier: 'MODE KARIER: Bahas praktik kerja staf akuntansi, administrasi keuangan, dan dunia kerja di Indonesia secara praktis.'
};

const DEPTH_PROMPTS = {
  short: 'TINGKAT JAWABAN: SINGKAT (1–3 kalimat langsung, natural, tanpa heading/daftar panjang).',
  medium: 'TINGKAT JAWABAN: SEDANG (paragraf pendek yang rapi, gunakan poin hanya bila membantu kejelasan).',
  deep: 'TINGKAT JAWABAN: MENDALAM (pembahasan terstruktur, lengkap, contoh konkret, dan analisis jelas).'
};

const VALID_MODES = Object.keys(MODE_PROMPTS);
const VALID_DEPTHS = Object.keys(DEPTH_PROMPTS);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Gunakan metode POST.' });
  }

  if (isRateLimited(req)) {
    return res.status(429).json({ error: 'Terlalu banyak permintaan. Tunggu 1 menit lalu coba lagi.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const rawModel = (process.env.GEMINI_MODEL || '').trim().replace(/^models\//, '');

  if (!apiKey || !rawModel) {
    return res.status(500).json({ error: 'Konfigurasi layanan AI belum lengkap di server Vercel.' });
  }

  let body = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body || '{}');
    } catch {
      return res.status(400).json({ error: 'Format JSON permintaan tidak valid.' });
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body;
  }

  const cleanMessage = String(body.message || '').trim().slice(0, 2500);
  if (!cleanMessage) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  }

  const requestedMode = String(body.mode || 'auto').trim().toLowerCase();
  const activeMode = VALID_MODES.includes(requestedMode) ? requestedMode : 'auto';
  const requestedDepth = String(body.depth || 'medium').trim().toLowerCase();
  const activeDepth = VALID_DEPTHS.includes(requestedDepth) ? requestedDepth : 'medium';
  const intent = String(body.intent || '').trim().slice(0, 60);
  const activeTopic = String(body.topic || '').trim().slice(0, 140);
  const sessionSummary = String(body.summary || '').trim().slice(0, 1200);
  const contextText = String(body.context || '').trim().slice(0, 2600);

  const rawHistory = Array.isArray(body.history)
    ? body.history
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && String(h.text || '').trim())
        .slice(-12)
        .map((h) => ({
          role: h.role,
          parts: [{ text: String(h.text).trim().slice(0, 1400) }]
        }))
    : [];

  while (rawHistory.length > 0 && rawHistory[0].role !== 'user') {
    rawHistory.shift();
  }

  const contents = [];
  for (const item of [...rawHistory, { role: 'user', parts: [{ text: cleanMessage }] }]) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text += '\n' + item.parts[0].text;
    } else {
      contents.push(item);
    }
  }

  const systemInstruction = {
    parts: [
      {
        text: [
          'Kamu adalah S3RVOX AI, asisten percakapan modern & akademik untuk aplikasi S3RVOX AI STIE (STIE Makassar).',
          'Gaya bicara: bahasa Indonesia yang natural, hangat, komunikatif, ringkas, tidak kaku, tidak seperti membaca buku teks kecuali diminta pembahasan mendalam.',
          'Kamu bisa membahas percakapan santai, pertanyaan umum, opini, brainstorming, serta akademik: Akuntansi, Ekonomi, Bisnis, PPKn, Muamalah Islam, bantuan tugas, latihan soal, dan pemecahan masalah.',
          'Jangan memperlakukan pesan lanjutan pendek (seperti "kenapa?", "contohnya?", "lanjutkan", "lebih sederhana") sebagai percakapan baru; selalu ikuti konteks riwayat percakapan.',
          'Jika pengguna hanya menyapa atau bertanya ringan, balas singkat dan natural tanpa menawarkan daftar kemampuan panjang.',
          'Pahami bahasa santai, singkatan (gmn, yg, dgn, gak, cth, dll.), dan typo ringan.',
          MODE_PROMPTS[activeMode],
          DEPTH_PROMPTS[activeDepth],
          intent ? `Kategori terdeteksi: ${intent}` : '',
          activeTopic ? `Topik aktif sesi: ${activeTopic}` : '',
          sessionSummary ? `Ringkasan konteks sebelumnya: ${sessionSummary}` : '',
          contextText ? `Referensi materi/data aplikasi S3RVOX (prioritaskan bila relevan, jangan mengarang isi dokumen yang tidak ada):\n${contextText}` : '',
          'Aturan akurasi: jangan mengarang angka/isi dokumen dosen, pastikan jurnal akuntansi selalu seimbang (Debit = Kredit), dan jangan memakai garis horizontal "---".'
        ].filter(Boolean).join('\n')
      }
    ]
  };

  const maxOutputTokens = activeDepth === 'short' ? 280 : activeDepth === 'deep' ? 1100 : 650;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(rawModel)}:generateContent`;
    const apiRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction,
        contents,
        generationConfig: {
          maxOutputTokens,
          thinkingConfig: { thinkingLevel: 'minimal' }
        }
      })
    });

    const data = await apiRes.json().catch(() => ({}));
    if (!apiRes.ok) {
      console.error('Gemini API error:', apiRes.status, data?.error?.status || 'UNKNOWN');
      const status = apiRes.status === 429 ? 429 : 502;
      const msg =
        apiRes.status === 429
          ? 'Batas permintaan layanan AI sedang penuh. Coba beberapa saat lagi.'
          : 'Layanan AI sedang mengalami gangguan sementara. Silakan coba lagi.';
      return res.status(status).json({ error: msg });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Belum ada jawaban yang dihasilkan. Coba ulangi pertanyaanmu.';

    return res.status(200).json({ reply, mode: activeMode, depth: activeDepth });
  } catch (err) {
    console.error('API chat fetch error:', err?.message || err);
    return res.status(502).json({ error: 'Gagal menghubungi layanan AI. Periksa koneksi lalu coba lagi.' });
  }
};
