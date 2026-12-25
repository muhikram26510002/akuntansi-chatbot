// Rate limiter ringan per instance serverless (perlindungan dasar terhadap spam)
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQ = 20;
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
  dosen: 'MODE DOSEN: Jelaskan teori akuntansi secara sistematis, akademis, dan akurat sesuai prinsip akuntansi Indonesia (SAK/EMKM bila relevan). Sertakan definisi, konsep inti, rumus jika ada, dan ringkasan.',
  tutor: 'MODE TUTOR: Ajari mahasiswa pemula dari nol dengan bahasa Indonesia sederhana, sabar, dan bertahap. Mulai dari 1 kalimat inti, jabarkan logika Debit = Kredit, beri 1 contoh konkret sederhana, dan akhiri dengan 1 pertanyaan latihan singkat.',
  koreksi: 'MODE KOREKSI: Periksa jawaban mahasiswa langkah demi langkah. Sebutkan bagian yang sudah benar, tunjukkan letak kesalahan beserta alasannya, lalu berikan perbaikan yang benar secara jelas. Jika data soal kurang lengkap, katakan dengan jujur.',
  latihan: 'MODE LATIHAN: Buat 1–3 soal latihan akuntansi sesuai topik yang diminta (pilihan ganda, hitungan, atau jurnal transaksi) beserta petunjuk singkat tanpa langsung membocorkan kunci sebelum diminta.',
  ujian: 'MODE UJIAN: Bertindak sebagai penguji UAS. Berikan soal simulasi bertahap atau evaluasi jawaban dengan standar penilaian akademik yang jelas.',
  karier: 'MODE KARIER: Bahas praktik kerja staf akuntansi & administrasi keuangan di perusahaan Indonesia (kas kecil, faktur, rekonsiliasi bank, arsip dokumen, Excel akuntansi, dan laporan bulanan).'
};

const VALID_MODES = Object.keys(MODE_PROMPTS);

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

  const cleanMessage = String(body.message || '').trim().slice(0, 2000);
  if (!cleanMessage) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  }

  const requestedMode = String(body.mode || 'tutor').trim().toLowerCase();
  const activeMode = VALID_MODES.includes(requestedMode) ? requestedMode : 'tutor';
  const contextText = String(body.context || '').trim().slice(0, 1800);

  const rawHistory = Array.isArray(body.history)
    ? body.history
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && String(h.text || '').trim())
        .slice(-6)
        .map((h) => ({
          role: h.role,
          parts: [{ text: String(h.text).trim().slice(0, 1200) }]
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
          'Kamu adalah S3RVOX AI, asisten & tutor akuntansi STIE Makassar.',
          MODE_PROMPTS[activeMode],
          'Aturan umum: gunakan bahasa Indonesia yang jelas, jangan mengarang angka/referensi jika data tidak cukup, pastikan setiap jurnal seimbang (Debit = Kredit), dan jangan memakai garis horizontal "---".',
          contextText ? `Konteks belajar pengguna (ringkasan): ${contextText}` : ''
        ].filter(Boolean).join('\n')
      }
    ]
  };

  const maxOutputTokens = activeMode === 'dosen' || activeMode === 'koreksi' || activeMode === 'latihan' ? 900 : 650;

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

    return res.status(200).json({ reply, mode: activeMode });
  } catch (err) {
    console.error('API chat fetch error:', err?.message || err);
    return res.status(502).json({ error: 'Gagal menghubungi layanan AI. Periksa koneksi lalu coba lagi.' });
  }
};
