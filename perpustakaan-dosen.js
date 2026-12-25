// S3RVOX AI STIE V3.0 — Perpustakaan Materi Dosen & Riwayat Versi Dokumen
(() => {
  const LIB_KEY = 's3rvox_perpustakaan_dosen_v1';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const OFFICIAL_DOCS = [
    {
      id: 'pdf-fisik-materi',
      name: 'Materi Akuntansi Pengantar - Siklus Akuntansi Perusahaan Dagang (Metode Fisik).pdf',
      course: 'D. Metode Periodik / Fisik',
      pages: 7,
      version: 'v1.0 (Resmi Dosen)',
      uploadedAt: '2026-12-25',
      status: 'Tersinkronisasi & Diverifikasi',
      linkedChapters: ['DAG-01', 'DAG-02', 'DAG-03', 'PER-01', 'PER-02', 'PER-03', 'PER-04'],
      notes: 'Mencakup ilustrasi UD Nusantara (PT Sentosa & Toko Maju), Bagian 6A Ikhtisar L/R, Bagian 6B Pendekatan HPP (Cost of Goods Sold), dan istilah Inggris resmi.'
    },
    {
      id: 'pdf-fisik-jawaban',
      name: 'Metode Fisik Jawaban PD Nusantara Niaga.pdf',
      course: 'D. Metode Periodik / Fisik',
      pages: 11,
      version: 'v1.0 (Resmi Dosen)',
      uploadedAt: '2026-12-25',
      status: 'Tersinkronisasi & Diverifikasi',
      linkedChapters: ['PER-03', 'PER-04'],
      notes: 'Total Jurnal Umum Rp501.500.000, HPP Rp58.890.000, Laba Kotor Rp90.410.000, Laba Bersih Rp28.960.000, Modal Akhir Rp922.260.000, Total Aset Rp1.137.010.000.'
    },
    {
      id: 'pdf-perpetual-materi',
      name: 'Materi Akuntansi Pengantar - Siklus Akuntansi Perusahaan Dagang (Metode Perpetual).pdf',
      course: 'E. Metode Perpetual',
      pages: 5,
      version: 'v1.0 (Resmi Dosen)',
      uploadedAt: '2026-12-25',
      status: 'Tersinkronisasi & Diverifikasi',
      linkedChapters: ['PRP-01', 'PRP-02', 'PRP-03', 'PRP-04'],
      notes: 'Mencakup ilustrasi PT Andalas Jaya (CV Makmur & Toko Bahagia), Stock Card, Moving Average, Inventory Shrinkage, dan Post-Closing Trial Balance.'
    },
    {
      id: 'pdf-perpetual-soal',
      name: 'Metode Perpetual Soal Komprehensif PD Nusantara Niaga.pdf',
      course: 'E. Metode Perpetual',
      pages: 4,
      version: 'v1.0 (Resmi Dosen)',
      uploadedAt: '2026-12-25',
      status: 'Tersinkronisasi & Diverifikasi',
      linkedChapters: ['PRP-01', 'PRP-03', 'PRP-04'],
      notes: 'COA resmi PD Nusantara Niaga (111 Kas di Bank, 112 Kas Kecil, 116 Persediaan Barang Dagang, 313 Ikhtisar L/R, 511 Beban Pokok Penjualan).'
    },
    {
      id: 'pdf-perpetual-jawaban',
      name: 'Metode Perpetual Jawaban PD Nusantara Niaga.pdf',
      course: 'E. Metode Perpetual',
      pages: 9,
      version: 'v1.0 (Resmi Dosen)',
      uploadedAt: '2026-12-25',
      status: 'Tersinkronisasi & Diverifikasi',
      linkedChapters: ['PRP-03', 'PRP-04'],
      notes: 'Total Jurnal Umum Rp650.500.000, Inventory Shrinkage Rp1.590.000, Laba Kotor Rp57.410.000, Rugi Bersih Rp4.040.000, Modal Akhir Rp889.260.000, Total Aset Rp1.104.010.000.'
    }
  ];

  function loadUserDocs() {
    try { return JSON.parse(localStorage.getItem(LIB_KEY) || '[]'); }
    catch { return []; }
  }

  function saveUserDocs(list) {
    localStorage.setItem(LIB_KEY, JSON.stringify(list));
  }

  function simpleHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h) ^ str.charCodeAt(i);
    return (h >>> 0).toString(16);
  }

  function renderLibrary() {
    const offBox = document.getElementById('lib-official-list');
    const usrBox = document.getElementById('lib-user-list');
    if (offBox) {
      offBox.innerHTML = OFFICIAL_DOCS.map((d) => `
        <div class="sim-card" style="border-left:4px solid #059669;">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
            <strong>${esc(d.name)}</strong>
            <span class="sim-badge-ok">${esc(d.status)}</span>
          </div>
          <p style="font-size:.82rem;margin:6px 0;opacity:.85;">
            Mata Kuliah: <strong>${esc(d.course)}</strong> • ${d.pages} halaman • Versi: ${esc(d.version)} • Bab: ${d.linkedChapters.map((c) => `<code>${esc(c)}</code>`).join(' ')}
          </p>
          <p style="font-size:.83rem;margin:0;">${esc(d.notes)}</p>
        </div>`).join('');
    }
    if (usrBox) {
      const docs = loadUserDocs();
      usrBox.innerHTML = docs.length
        ? docs.map((d) => `
          <div class="sim-card">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
              <strong>${esc(d.name)}</strong>
              <span class="status-pill">${esc(d.status)}</span>
            </div>
            <p style="font-size:.82rem;margin:6px 0;opacity:.85;">
              Mata Kuliah: <strong>${esc(d.course)}</strong> • Ukuran: ${(d.size / 1024).toFixed(1)} KB • Versi: <strong>v${d.version}</strong> • Diunggah: ${esc(d.uploadedAt)}
            </p>
            ${d.diffNote ? `<div class="sim-note" style="margin-top:6px;">${esc(d.diffNote)}</div>` : ''}
            ${d.preview ? `<pre style="font-size:.76rem;white-space:pre-wrap;background:var(--surface-soft);padding:8px;border-radius:8px;max-height:110px;overflow:auto;">${esc(d.preview)}</pre>` : ''}
            <button type="button" class="text-danger-btn" data-lib-del="${esc(d.id)}">Hapus Catatan Ini</button>
          </div>`).join('')
        : '<p style="font-size:.85rem;opacity:.8;">Belum ada dokumen tambahan yang Anda unggah. Anda dapat mengunggah PDF, DOCX, XLSX, PPTX, atau TXT dari HP.</p>';
    }
  }

  function init() {
    if (!document.getElementById('view-perpustakaan')) return;

    document.getElementById('lib-upload-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('lib-file-input');
      const course = document.getElementById('lib-course-select').value;
      const file = input?.files?.[0];
      if (!file) return alert('Pilih file terlebih dahulu dari perangkat Anda.');

      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const isText = ['txt', 'md', 'csv'].includes(ext);
      const reader = new FileReader();

      reader.onload = () => {
        const docs = loadUserDocs();
        const prev = docs.filter((d) => d.name === file.name).sort((a, b) => b.version - a.version)[0];
        const version = prev ? prev.version + 1 : 1;

        let status = '';
        let preview = '';
        let checksum = '';
        let diffNote = '';

        if (isText) {
          const text = String(reader.result || '');
          checksum = simpleHash(text);
          preview = text.slice(0, 600);
          status = 'Teks Dibaca & Terverifikasi Lokal';
          if (prev) {
            diffNote = prev.checksum === checksum
              ? `Versi v${version} identik dengan v${prev.version} (tidak ada perubahan isi teks).`
              : `Terdeteksi perubahan isi dibanding v${prev.version} (ukuran ${prev.size} B → ${file.size} B).`;
          }
        } else {
          checksum = `${file.size}-${file.lastModified}`;
          status = 'Tersimpan — File Biner (Belum Diparse Penuh)';
          diffNote = prev
            ? `Dokumen baru v${version} disimpan tanpa menghapus v${prev.version}. Untuk sinkronisasi isi penuh .${ext}, salin teks/konfirmasi poin berubah ke materi.`
            : `File .${ext} berhasil dicatat sebagai referensi lokal. Sistem tidak mengklaim isi biner sudah tersinkronisasi penuh ke bank soal sebelum diverifikasi manual.`;
        }

        docs.unshift({
          id: `doc_${Date.now().toString(36)}`,
          name: file.name,
          ext,
          course,
          size: file.size,
          version,
          checksum,
          uploadedAt: new Date().toISOString().slice(0, 10),
          status,
          preview,
          diffNote
        });
        saveUserDocs(docs);
        e.target.reset();
        renderLibrary();
      };

      if (isText) reader.readAsText(file);
      else reader.readAsArrayBuffer(file);
    });

    document.getElementById('lib-user-list')?.addEventListener('click', (e) => {
      const id = e.target?.dataset?.libDel;
      if (!id) return;
      if (confirm('Hapus catatan dokumen ini dari daftar Perpustakaan?')) {
        saveUserDocs(loadUserDocs().filter((d) => d.id !== id));
        renderLibrary();
      }
    });

    renderLibrary();
  }

  window.S3RVOX_LIBRARY = { OFFICIAL_DOCS, LIB_KEY };
  document.addEventListener('DOMContentLoaded', init);
})();
