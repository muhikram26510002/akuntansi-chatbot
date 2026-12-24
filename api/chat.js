module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Gunakan metode POST.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const rawModel = (process.env.GEMINI_MODEL || '').trim().replace(/^models\//, '');

  if (!apiKey || !rawModel) {
    return res.status(500).json({ error: 'GEMINI_API_KEY atau GEMINI_MODEL belum diatur di Vercel.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const cleanMessage = String(body.message || '').trim().slice(0, 2000);
  if (!cleanMessage) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
  }

  const contextText = String(body.context || '').slice(0, 1200);
  const rawHistory = Array.isArray(body.history)
    ? body.history
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && String(h.text || '').trim())
        .slice(-4)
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
        text: `Kamu adalah Guru AI Akuntansi (STIE Makassar). Jawab pakai bahasa Indonesia sederhana, ringkas, bertahap (maks 120 kata). Wajib: 1 kalimat inti, poin singkat (Debit = Kredit), 1 contoh Rini Bakehouse, dan 1 pertanyaan latihan singkat. Data: ${contextText}`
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
          maxOutputTokens: 380,
          thinkingConfig: { thinkingLevel: 'minimal' }
        }
      })
    });

    const data = await apiRes.json().catch(() => ({}));
    if (!apiRes.ok) {
      const apiMsg = data?.error?.message || `HTTP ${apiRes.status}`;
      return res.status(apiRes.status).json({ error: `API Gemini gagal: ${apiMsg}` });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Belum ada jawaban yang dihasilkan. Coba ulangi pertanyaanmu.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(502).json({ error: `Gagal menghubungi API AI: ${err.message || err}` });
  }
};
