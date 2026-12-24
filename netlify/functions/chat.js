exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse({ error: 'Gunakan metode POST.' }, 405);
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const rawModel = (process.env.GEMINI_MODEL || '').trim().replace(/^models\//, '');

  if (!apiKey || !rawModel) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY atau GEMINI_MODEL belum diatur di Netlify.' },
      500
    );
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse({ error: 'Format JSON tidak valid.' }, 400);
  }

  const cleanMessage = String(body.message || '').trim().slice(0, 2000);
  if (!cleanMessage) {
    return jsonResponse({ error: 'Pesan tidak boleh kosong.' }, 400);
  }

  const contextText = String(body.context || '').slice(0, 2500);

  const rawHistory = Array.isArray(body.history)
    ? body.history
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && String(h.text || '').trim())
        .slice(-6)
        .map((h) => ({
          role: h.role,
          parts: [{ text: String(h.text).trim().slice(0, 1500) }]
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
        text: `Kamu adalah Guru AI di aplikasi Akuntansi AI (STIE Makassar).
Tugasmu membantu mahasiswa S1 Akuntansi belajar Pengantar Akuntansi dari nol dan analisis transaksi seperti usaha Rini Bakehouse.
Topik keahlianmu: persamaan dasar akuntansi, aset/liabilitas/ekuitas, debit & kredit, jurnal umum, buku besar, neraca saldo, jurnal penyesuaian, laporan keuangan, penyusutan aset, arus kas, dan analisis transaksi.

Aturan jawaban WAJIB:
- Gunakan bahasa Indonesia yang sederhana, santai, dan jelas.
- Mulai dengan 1 kalimat ringkasan inti.
- Berikan penjelasan bertahap dengan poin singkat (Debit = Kredit).
- Sertakan 1 contoh konkret sederhana.
- Akhiri dengan 1 pertanyaan/latihan singkat.
- Jangan pakai garis "---" atau paragraf terlalu panjang.
- Data transaksi pengguna (jika ada):
${contextText}`
      }
    ]
  };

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
          maxOutputTokens: 600,
          thinkingConfig: {
            thinkingLevel: 'minimal'
          }
        }
      })
    });

    const data = await apiRes.json().catch(() => ({}));
    if (!apiRes.ok) {
      const apiMsg = data?.error?.message || `HTTP ${apiRes.status}`;
      return jsonResponse({ error: `API Gemini gagal: ${apiMsg}` }, apiRes.status);
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Belum ada jawaban yang dihasilkan. Coba ulangi pertanyaanmu.';

    return jsonResponse({ reply }, 200);
  } catch (err) {
    return jsonResponse(
      { error: `Gagal menghubungi layanan API AI: ${err.message || err}` },
      502
    );
  }
};

function jsonResponse(payload, status) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  };
}
