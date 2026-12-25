// S3RVOX AI STIE V3.0 — USAHA MANDIRI (S3RVOX BUSINESS ACCOUNTING)
// Sistem pencatatan akuntansi multi-usaha dari nol (saldo awal Rp0, terisolasi per usaha).
(() => {
  const STORAGE_KEY = 's3rvox_usaha_mandiri_v1';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rp = (n, cur = 'IDR') => {
    const val = Math.round(Number(n) || 0);
    const abs = Math.abs(val).toLocaleString('id-ID');
    const prefix = cur === 'USD' ? '$' : 'Rp';
    return val < 0 ? `-${prefix}${abs}` : `${prefix}${abs}`;
  };
  const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  function defaultCOA(businessType = 'dagang', method = 'perpetual') {
    const base = [
      { code: '111', name: 'Kas', type: 'aset', isCash: true, active: true },
      { code: '112', name: 'Kas di Bank', type: 'aset', isCash: true, active: true },
      { code: '113', name: 'Kas Kecil', type: 'aset', isCash: true, active: true },
      { code: '114', name: 'Piutang Usaha', type: 'aset', active: true },
      { code: '115', name: 'Persediaan Barang Dagang', type: 'aset', active: true },
      { code: '116', name: 'Perlengkapan', type: 'aset', active: true },
      { code: '121', name: 'Peralatan', type: 'aset_tetap', active: true },
      { code: '122', name: 'Akum. Penyusutan Peralatan', type: 'contra_aset', normal: 'kredit', active: true },
      { code: '123', name: 'Kendaraan', type: 'aset_tetap', active: true },
      { code: '124', name: 'Akum. Penyusutan Kendaraan', type: 'contra_aset', normal: 'kredit', active: true },
      { code: '211', name: 'Utang Usaha', type: 'utang', active: true },
      { code: '221', name: 'Utang Bank', type: 'utang_panjang', active: true },
      { code: '311', name: 'Modal Pemilik', type: 'modal', active: true },
      { code: '312', name: 'Prive Pemilik', type: 'prive', active: true },
      { code: '313', name: 'Ikhtisar Laba Rugi', type: 'modal', active: true },
      { code: '411', name: businessType === 'jasa' ? 'Pendapatan Jasa' : 'Pendapatan Penjualan', type: 'pendapatan', active: true },
      { code: '412', name: 'Retur Penjualan', type: 'contra_pendapatan', active: true },
      { code: '413', name: 'Potongan Penjualan', type: 'contra_pendapatan', active: true },
      { code: '511', name: method === 'perpetual' ? 'Beban Pokok Penjualan' : 'Harga Pokok Penjualan (HPP)', type: 'hpp', active: true },
      { code: '512', name: 'Retur Pembelian', type: 'contra_pembelian', normal: 'kredit', active: true },
      { code: '611', name: 'Beban Gaji', type: 'beban', active: true },
      { code: '612', name: 'Beban Listrik & Air', type: 'beban', active: true },
      { code: '613', name: 'Beban Transportasi', type: 'beban', active: true },
      { code: '614', name: 'Beban Perlengkapan', type: 'beban', active: true },
      { code: '615', name: 'Beban Penyusutan', type: 'beban', active: true },
      { code: '616', name: 'Beban Operasional Lainnya', type: 'beban', active: true }
    ];
    if (businessType === 'jasa') {
      return base.filter((a) => !['115', '512'].includes(a.code));
    }
    if (businessType === 'manufaktur') {
      base.splice(5, 0, { code: '115B', name: 'Persediaan Bahan Baku', type: 'aset', active: true });
      base.splice(6, 0, { code: '115C', name: 'Persediaan Barang Dalam Proses', type: 'aset', active: true });
    }
    return base;
  }

  const TX_TEMPLATES = [
    { key: 'modal_awal', label: '1. Setoran Modal Awal Tunai', debit: '111', credit: '311', desc: 'Setoran modal awal pemilik', learn: 'Aset (Kas) bertambah di Debit, Ekuitas (Modal) bertambah di Kredit. Masuk ke Neraca & Arus Kas Pendanaan.' },
    { key: 'terima_kas', label: '2. Penerimaan Kas / Pendapatan Tunai', debit: '111', credit: '411', desc: 'Penerimaan kas operasional', learn: 'Kas bertambah (Debit) dan Pendapatan bertambah (Kredit), menaikkan Laba Bersih.' },
    { key: 'keluar_kas', label: '3. Pengeluaran Kas / Beban Operasional', debit: '616', credit: '111', desc: 'Pengeluaran beban operasional', learn: 'Beban bertambah (Debit) mengurangi Laba Bersih; Kas berkurang (Kredit).' },
    { key: 'beli_tunai', label: '4. Pembelian Barang Tunai', debit: '115', credit: '111', desc: 'Pembelian barang dagang tunai', learn: 'Persediaan bertambah (Debit) dan Kas berkurang (Kredit). Total Aset tetap sama, belum memengaruhi laba rugi sampai barang terjual.' },
    { key: 'beli_kredit', label: '5. Pembelian Barang Kredit', debit: '115', credit: '211', desc: 'Pembelian barang dagang kredit', learn: 'Persediaan bertambah (Debit) dan Utang Usaha bertambah (Kredit). Kas belum keluar.' },
    { key: 'jual_tunai', label: '6. Penjualan Tunai (+ opsional HPP)', debit: '111', credit: '411', desc: 'Penjualan barang tunai', askHpp: true, learn: 'Kas bertambah (Debit) & Penjualan bertambah (Kredit). Jika mengisi HPP (perpetual), Beban Pokok Penjualan bertambah (Debit) & Persediaan berkurang (Kredit).' },
    { key: 'jual_kredit', label: '7. Penjualan Kredit (+ opsional HPP)', debit: '114', credit: '411', desc: 'Penjualan barang kredit', askHpp: true, learn: 'Piutang Usaha bertambah (Debit) & Penjualan bertambah (Kredit). Kas belum masuk.' },
    { key: 'bayar_utang', label: '8. Pembayaran Utang Usaha', debit: '211', credit: '111', desc: 'Pembayaran utang ke pemasok', learn: 'Utang Usaha berkurang (Debit) & Kas berkurang (Kredit). Tidak memengaruhi laba rugi.' },
    { key: 'terima_piutang', label: '9. Penerimaan Piutang', debit: '111', credit: '114', desc: 'Pelunasan piutang dari pelanggan', learn: 'Kas bertambah (Debit) & Piutang Usaha berkurang (Kredit).' },
    { key: 'retur_beli', label: '10. Retur Pembelian', debit: '211', credit: '115', desc: 'Pengembalian barang rusak ke pemasok', learn: 'Utang berkurang (Debit) & Persediaan berkurang (Kredit).' },
    { key: 'retur_jual', label: '11. Retur Penjualan', debit: '412', credit: '114', desc: 'Retur penjualan dari pelanggan', learn: 'Retur Penjualan (akun kontra pendapatan) bertambah (Debit) mengurangi penjualan bersih.' },
    { key: 'beli_perlengkapan', label: '12. Beli Perlengkapan Tunai', debit: '116', credit: '111', desc: 'Pembelian perlengkapan usaha', learn: 'Perlengkapan (Aset) bertambah (Debit) dan Kas berkurang (Kredit).' },
    { key: 'bayar_gaji', label: '13. Pembayaran Gaji', debit: '611', credit: '111', desc: 'Pembayaran gaji karyawan', learn: 'Beban Gaji bertambah (Debit) & Kas berkurang (Kredit), menurunkan laba bersih.' },
    { key: 'bayar_listrik', label: '14. Pembayaran Listrik & Air', debit: '612', credit: '111', desc: 'Pembayaran listrik dan air', learn: 'Beban Listrik & Air bertambah (Debit) & Kas berkurang (Kredit).' },
    { key: 'bayar_transport', label: '15. Biaya Transportasi', debit: '613', credit: '111', desc: 'Biaya transportasi operasional', learn: 'Beban Transportasi bertambah (Debit) & Kas berkurang (Kredit).' },
    { key: 'penyusutan', label: '16. Penyusutan Aset Tetap', debit: '615', credit: '122', desc: 'Beban penyusutan periode berjalan', learn: 'Jurnal penyesuaian non-kas: Beban Penyusutan (Debit) & Akum. Penyusutan (Kredit).' },
    { key: 'prive', label: '17. Prive Pemilik', debit: '312', credit: '111', desc: 'Penarikan kas pribadi pemilik', learn: 'Prive mengurangi Modal Akhir (Debit) & Kas berkurang (Kredit). Bukan beban usaha.' },
    { key: 'penyesuaian', label: '18. Transaksi Penyesuaian', debit: '614', credit: '116', desc: 'Pemakaian perlengkapan akhir periode', learn: 'Mengubah aset yang terpakai menjadi beban pada periode yang tepat (accrual basis).' },
    { key: 'transfer_bank', label: '19. Setor Kas ke Bank', debit: '112', credit: '111', desc: 'Setoran tunai ke rekening bank', learn: 'Mutasi internal: Saldo Bank bertambah (Debit), Kas Tunai berkurang (Kredit).' },
    { key: 'pinjam_bank', label: '20. Pencairan Pinjaman Bank', debit: '112', credit: '221', desc: 'Pencairan pinjaman modal bank', learn: 'Kas di Bank bertambah (Debit) & Utang Bank bertambah (Kredit). Arus Kas Pendanaan.' }
  ];

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.businesses)) return parsed;
      }
    } catch {}
    return { activeId: null, learningMode: 'pemula', businesses: [] };
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  let store = loadStore();
  let activeSubtab = 'ringkasan';
  let editingTxId = null;

  function getActiveBiz() {
    if (!store.businesses.length) return null;
    return store.businesses.find((b) => b.id === store.activeId) || store.businesses[0];
  }

  function computeBiz(biz) {
    if (!biz) return null;
    return window.S3RVOX_ENGINE.computeFullCycle(biz.accounts, biz.transactions, { method: biz.method });
  }

  function isPeriodClosed(biz, dateStr) {
    if (!biz || !Array.isArray(biz.closedPeriods) || !dateStr) return false;
    const ym = String(dateStr).slice(0, 7);
    const y = String(dateStr).slice(0, 4);
    return biz.closedPeriods.some((p) => !p.reopened && (p.period === ym || p.period === y));
  }

  function renderBusinessSelector() {
    const sel = document.getElementById('um-biz-select');
    const badge = document.getElementById('um-active-badge');
    if (sel) {
      if (!store.businesses.length) {
        sel.innerHTML = '<option value="">— Belum ada usaha (klik + Buat Usaha Baru) —</option>';
      } else {
        sel.innerHTML = store.businesses.map((b) =>
          `<option value="${esc(b.id)}" ${b.id === getActiveBiz()?.id ? 'selected' : ''}>${esc(b.logo || '🏪')} ${esc(b.name)} (${esc(b.businessType.toUpperCase())} • ${esc(b.method.toUpperCase())})</option>`
        ).join('');
      }
    }
    const biz = getActiveBiz();
    if (badge) {
      badge.innerHTML = biz
        ? `<strong>Usaha Aktif:</strong> ${esc(biz.logo || '🏪')} ${esc(biz.name)} • Pemilik: ${esc(biz.owner || '-')} • Periode: ${esc(biz.period || '-')} • Metode: <strong>${esc(biz.method.toUpperCase())}</strong>`
        : 'Belum ada usaha aktif. Klik tombol <strong>+ Buat Usaha Baru</strong> untuk memulai dari saldo Rp0.';
    }
  }

  function renderMain() {
    renderBusinessSelector();
    const emptyState = document.getElementById('um-empty-state');
    const workspace = document.getElementById('um-workspace');
    const biz = getActiveBiz();

    if (!biz) {
      if (emptyState) emptyState.hidden = false;
      if (workspace) workspace.hidden = true;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    if (workspace) workspace.hidden = false;

    const cycle = computeBiz(biz);
    const t = cycle.totals;
    const cur = biz.currency || 'IDR';

    // Mode toggle button
    document.querySelectorAll('[data-um-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.umMode === store.learningMode);
    });

    // Subtab panels
    document.querySelectorAll('[data-umtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.umtab === activeSubtab);
    });
    document.querySelectorAll('.um-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `umpanel-${activeSubtab}`);
    });

    // 1. RINGKASAN
    const ringEl = document.getElementById('um-kpi-grid');
    if (ringEl) {
      ringEl.innerHTML = `
        <div class="sim-kpi"><span>Saldo Kas &amp; Bank</span><strong>${rp(t.kasTotal, cur)}</strong></div>
        <div class="sim-kpi"><span>Persediaan</span><strong>${rp(t.persediaan, cur)}</strong></div>
        <div class="sim-kpi"><span>Piutang Usaha</span><strong>${rp(t.piutang, cur)}</strong></div>
        <div class="sim-kpi"><span>Utang Usaha</span><strong>${rp(t.utang, cur)}</strong></div>
        <div class="sim-kpi"><span>Pendapatan Bersih</span><strong>${rp(t.pendapatan, cur)}</strong></div>
        <div class="sim-kpi"><span>${biz.method === 'perpetual' ? 'Beban Pokok Penjualan' : 'HPP'}</span><strong>${rp(t.hpp, cur)}</strong></div>
        <div class="sim-kpi"><span>Laba Kotor</span><strong>${rp(t.labaKotor, cur)}</strong></div>
        <div class="sim-kpi ${t.laba >= 0 ? 'profit' : 'loss'}"><span>${t.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</span><strong>${rp(t.laba, cur)}</strong></div>
        <div class="sim-kpi"><span>Total Aset</span><strong>${rp(t.aset, cur)}</strong></div>
        <div class="sim-kpi"><span>Modal Akhir</span><strong>${rp(t.modalAkhir, cur)}</strong></div>
      `;
    }
    const balNote = document.getElementById('um-balance-check');
    if (balNote) {
      balNote.innerHTML = t.balanceSheetBalanced && t.journalBalanced && t.tbBalanced
        ? `<span class="sim-badge-ok">SEIMBANG (BALANCE)</span> Aset (${rp(t.aset, cur)}) = Kewajiban (${rp(t.utang, cur)}) + Modal Akhir (${rp(t.modalAkhir, cur)}) | Jurnal: ${rp(t.journalDebit, cur)}`
        : `<span class="sim-badge-err">TIDAK SEIMBANG — PERIKSA JURNAL</span>`;
    }

    // 2. INPUT TRANSAKSI
    const tplSel = document.getElementById('um-tx-template');
    if (tplSel && !tplSel.options.length) {
      tplSel.innerHTML = '<option value="">— Pilih Template Cepat (20 Jenis Transaksi) —</option>' +
        TX_TEMPLATES.map((tp) => `<option value="${esc(tp.key)}">${esc(tp.label)}</option>`).join('');
    }
    const activeAccounts = biz.accounts.filter((a) => a.active !== false);
    const accOpts = activeAccounts.map((a) => `<option value="${esc(a.code)}">${esc(a.code)} — ${esc(a.name)}</option>`).join('');
    const dSel = document.getElementById('um-tx-debit');
    const cSel = document.getElementById('um-tx-credit');
    if (dSel && cSel && !editingTxId) {
      const prevD = dSel.value;
      const prevC = cSel.value;
      dSel.innerHTML = accOpts;
      cSel.innerHTML = accOpts;
      if (activeAccounts.some((a) => a.code === prevD)) dSel.value = prevD;
      if (activeAccounts.some((a) => a.code === prevC)) cSel.value = prevC;
      else if (activeAccounts[1]) cSel.value = activeAccounts[1].code;
    }

    // 3. JURNAL & RIWAYAT
    const jBody = document.getElementById('um-jurnal-body');
    const jFoot = document.getElementById('um-jurnal-foot');
    if (jBody) {
      if (!biz.transactions.length) {
        jBody.innerHTML = '<tr><td colspan="6" style="opacity:.75;">Belum ada transaksi. Saldo seluruh akun saat ini Rp0.</td></tr>';
      } else {
        const accMap = new Map(biz.accounts.map((a) => [a.code, a.name]));
        jBody.innerHTML = biz.transactions.map((tx) => {
          const lines = window.S3RVOX_ENGINE.normalizeTxLines(tx);
          const locked = isPeriodClosed(biz, tx.date);
          return lines.map((l, idx) => `
            <tr>
              <td>${idx === 0 ? esc(tx.date) : ''}</td>
              <td>${idx === 0 ? esc(tx.ref) : ''}</td>
              <td>${idx === 0 ? esc(tx.desc) + (locked ? ' <small style="color:#d97706;">[Tutup Buku]</small>' : '') : ''}</td>
              <td style="${l.credit > 0 ? 'padding-left:18px;opacity:.88;' : ''}">${esc(l.account)} — ${esc(accMap.get(l.account) || l.account)}</td>
              <td class="sim-num">${l.debit ? rp(l.debit, cur) : '-'}</td>
              <td class="sim-num">${l.credit ? rp(l.credit, cur) : '-'}</td>
              <td style="white-space:nowrap;">${idx === 0 ? (locked ? '<small style="opacity:.6;">Terkunci</small>' : `<button type="button" class="text-danger-btn" style="color:var(--blue);margin-right:6px;" data-um-edit="${esc(tx.id)}">Edit</button><button type="button" class="text-danger-btn" data-um-del="${esc(tx.id)}">Hapus</button>`) : ''}</td>
            </tr>`).join('');
        }).join('');
      }
    }
    if (jFoot) {
      jFoot.innerHTML = `<tr><th colspan="4">TOTAL DEBIT &amp; KREDIT</th><th class="sim-num">${rp(t.journalDebit, cur)}</th><th class="sim-num">${rp(t.journalCredit, cur)}</th><th></th></tr>`;
    }

    // 4. BUKU BESAR & NERACA SALDO
    const lSel = document.getElementById('um-ledger-select');
    if (lSel) {
      const prev = lSel.value;
      lSel.innerHTML = biz.accounts.map((a) => `<option value="${esc(a.code)}">${esc(a.code)} — ${esc(a.name)}</option>`).join('');
      if (biz.accounts.some((a) => a.code === prev)) lSel.value = prev;
      const code = lSel.value || biz.accounts[0]?.code;
      const entries = cycle.ledger[code] || [];
      const lBody = document.getElementById('um-ledger-body');
      if (lBody) {
        lBody.innerHTML = entries.length
          ? entries.map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.ref)}</td><td>${esc(e.desc)}</td><td class="sim-num">${e.debit ? rp(e.debit, cur) : '-'}</td><td class="sim-num">${e.credit ? rp(e.credit, cur) : '-'}</td><td class="sim-num"><strong>${rp(e.balance, cur)}</strong></td></tr>`).join('')
          : '<tr><td colspan="6" style="opacity:.75;">Saldo akun ini Rp0 (belum ada mutasi).</td></tr>';
      }
    }
    const tbBody = document.getElementById('um-tb-body');
    const tbFoot = document.getElementById('um-tb-foot');
    if (tbBody) {
      tbBody.innerHTML = cycle.trialBalance.length
        ? cycle.trialBalance.map((r) => `<tr><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="sim-num">${r.debit ? rp(r.debit, cur) : '-'}</td><td class="sim-num">${r.credit ? rp(r.credit, cur) : '-'}</td></tr>`).join('')
        : '<tr><td colspan="4" style="opacity:.75;">Neraca saldo kosong (semua akun Rp0).</td></tr>';
    }
    if (tbFoot) {
      tbFoot.innerHTML = `<tr><th colspan="2">TOTAL (${t.tbBalanced ? 'SEIMBANG' : 'SELISIH'})</th><th class="sim-num">${rp(t.tbDebit, cur)}</th><th class="sim-num">${rp(t.tbCredit, cur)}</th></tr>`;
    }

    // 5. LAPORAN KEUANGAN LENGKAP
    const lapEl = document.getElementById('um-reports-container');
    if (lapEl) {
      const cf = cycle.cashFlow;
      const utangRows = biz.accounts.filter((a) => window.S3RVOX_ENGINE.isLiability(a) && cycle.balances[a.code]);
      const piutangRows = biz.accounts.filter((a) => window.S3RVOX_ENGINE.isReceivableLike(a) && cycle.balances[a.code]);
      const postCloseRows = cycle.postClosingTrialBalance.map((r) =>
        `<tr><td>${esc(r.code)}</td><td>${esc(r.name)}</td><td class="sim-num">${r.debit ? rp(r.debit, cur) : '-'}</td><td class="sim-num">${r.credit ? rp(r.credit, cur) : '-'}</td></tr>`
      ).join('') || '<tr><td colspan="4" style="opacity:.75;">Belum ada saldo riil.</td></tr>';

      lapEl.innerHTML = `
        <div class="sim-card">
          <h3>Laporan Laba Rugi — ${esc(biz.name)}</h3>
          <div class="sim-table-wrap"><table class="sim-table">
            <tr><td>Pendapatan Bruto</td><td class="sim-num">${rp(t.pendapatanBruto, cur)}</td></tr>
            <tr><td>Retur &amp; Potongan Penjualan</td><td class="sim-num">(${rp(t.contraPendapatan, cur)})</td></tr>
            <tr><td><strong>Pendapatan / Penjualan Bersih</strong></td><td class="sim-num"><strong>${rp(t.pendapatan, cur)}</strong></td></tr>
            <tr><td>${biz.method === 'perpetual' ? 'Beban Pokok Penjualan (COGS)' : 'Harga Pokok Penjualan (HPP)'}</td><td class="sim-num">(${rp(t.hpp, cur)})</td></tr>
            <tr><td><strong>Laba Kotor</strong></td><td class="sim-num"><strong>${rp(t.labaKotor, cur)}</strong></td></tr>
            <tr><td>Total Beban Operasional</td><td class="sim-num">(${rp(t.bebanOperasional, cur)})</td></tr>
            <tr><th>${t.laba >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH'}</th><th class="sim-num" style="color:${t.laba >= 0 ? '#059669' : '#dc2626'};">${rp(t.laba, cur)}</th></tr>
          </table></div>
        </div>
        <div class="sim-card">
          <h3>Laporan Perubahan Modal</h3>
          <div class="sim-table-wrap"><table class="sim-table">
            <tr><td>Modal Awal / Setoran Pemilik</td><td class="sim-num">${rp(t.modalAwal, cur)}</td></tr>
            <tr><td>${t.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</td><td class="sim-num">${rp(t.laba, cur)}</td></tr>
            <tr><td>Prive Pemilik</td><td class="sim-num">(${rp(t.prive, cur)})</td></tr>
            <tr><th>MODAL AKHIR</th><th class="sim-num">${rp(t.modalAkhir, cur)}</th></tr>
          </table></div>
        </div>
        <div class="sim-card">
          <h3>Neraca (Laporan Posisi Keuangan)</h3>
          <div class="sim-table-wrap"><table class="sim-table">
            <tr><td>Kas Tunai &amp; Kas Kecil</td><td class="sim-num">${rp(t.kas, cur)}</td></tr>
            <tr><td>Kas di Bank</td><td class="sim-num">${rp(t.bank, cur)}</td></tr>
            <tr><td>Piutang Usaha</td><td class="sim-num">${rp(t.piutang, cur)}</td></tr>
            <tr><td>Persediaan</td><td class="sim-num">${rp(t.persediaan, cur)}</td></tr>
            <tr><td>Perlengkapan</td><td class="sim-num">${rp(t.perlengkapan, cur)}</td></tr>
            <tr><th>TOTAL ASET</th><th class="sim-num">${rp(t.aset, cur)}</th></tr>
            <tr><td>Total Kewajiban / Utang</td><td class="sim-num">${rp(t.utang, cur)}</td></tr>
            <tr><td>Modal Akhir</td><td class="sim-num">${rp(t.modalAkhir, cur)}</td></tr>
            <tr><th>TOTAL KEWAJIBAN + EKUITAS (${t.balanceSheetBalanced ? 'SEIMBANG' : 'SELISIH'})</th><th class="sim-num">${rp(t.liabilitasDanEkuitas, cur)}</th></tr>
          </table></div>
        </div>
        <div class="sim-card">
          <h3>Laporan Arus Kas (Metode Langsung Sederhana)</h3>
          <div class="sim-table-wrap"><table class="sim-table">
            <tr><td>Arus Kas Masuk Operasi</td><td class="sim-num">${rp(cf.operasiIn, cur)}</td></tr>
            <tr><td>Arus Kas Keluar Operasi</td><td class="sim-num">(${rp(cf.operasiOut, cur)})</td></tr>
            <tr><td>Arus Kas Neto Aktivitas Investasi</td><td class="sim-num">${rp(cf.investasiNet, cur)}</td></tr>
            <tr><td>Arus Kas Neto Aktivitas Pendanaan</td><td class="sim-num">${rp(cf.pendanaanNet, cur)}</td></tr>
            <tr><th>SALDO KAS &amp; BANK AKHIR</th><th class="sim-num">${rp(cf.endingCash, cur)}</th></tr>
          </table></div>
        </div>
        <div class="sim-card">
          <h3>Laporan Utang &amp; Piutang</h3>
          <p style="font-size:.84rem;margin:4px 0;"><strong>Piutang:</strong> ${piutangRows.map((a) => `${esc(a.name)} ${rp(cycle.balances[a.code], cur)}`).join(', ') || 'Rp0'}</p>
          <p style="font-size:.84rem;margin:4px 0;"><strong>Utang:</strong> ${utangRows.map((a) => `${esc(a.name)} ${rp(cycle.balances[a.code], cur)}`).join(', ') || 'Rp0'}</p>
        </div>
        <div class="sim-card">
          <h3>Neraca Saldo Setelah Penutupan (Post-Closing Trial Balance)</h3>
          <div class="sim-table-wrap"><table class="sim-table">
            <thead><tr><th>Kode</th><th>Akun Riil</th><th class="sim-num">Debit</th><th class="sim-num">Kredit</th></tr></thead>
            <tbody>${postCloseRows}</tbody>
            <tfoot><tr><th colspan="2">TOTAL</th><th class="sim-num">${rp(t.postCloseDebit, cur)}</th><th class="sim-num">${rp(t.postCloseCredit, cur)}</th></tr></tfoot>
          </table></div>
        </div>
      `;
    }

    // 6. KUSTOMISASI (COA, PRODUK, PROFIL, TUTUP BUKU)
    const coaBody = document.getElementById('um-coa-body');
    if (coaBody) {
      const usedCodes = new Set();
      biz.transactions.forEach((tx) => {
        window.S3RVOX_ENGINE.normalizeTxLines(tx).forEach((l) => usedCodes.add(l.account));
      });
      coaBody.innerHTML = biz.accounts.map((a) => {
        const used = usedCodes.has(a.code);
        const active = a.active !== false;
        return `<tr style="${active ? '' : 'opacity:.55;'}">
          <td><code>${esc(a.code)}</code></td>
          <td>${esc(a.name)} ${used ? '<small style="color:var(--blue);">(dipakai)</small>' : ''}</td>
          <td>${esc(a.type)}</td>
          <td>${active ? 'Aktif' : 'Nonaktif'}</td>
          <td><button type="button" class="text-danger-btn" data-um-toggle-acc="${esc(a.code)}">${active ? 'Nonaktifkan' : 'Aktifkan'}</button></td>
        </tr>`;
      }).join('');
    }

    const prodBody = document.getElementById('um-prod-body');
    if (prodBody) {
      const prods = biz.products || [];
      prodBody.innerHTML = prods.length
        ? prods.map((p) => `<tr><td>${esc(p.name)}</td><td class="sim-num">${rp(p.buyPrice, cur)}</td><td class="sim-num">${rp(p.sellPrice, cur)}</td><td class="sim-num">${esc(p.stock)}</td><td><button type="button" class="text-danger-btn" data-um-del-prod="${esc(p.id)}">Hapus</button></td></tr>`).join('')
        : '<tr><td colspan="5" style="opacity:.75;">Belum ada produk/jasa terdaftar.</td></tr>';
    }

    const closeBody = document.getElementById('um-closed-list');
    if (closeBody) {
      const list = biz.closedPeriods || [];
      closeBody.innerHTML = list.length
        ? list.map((p, idx) => `
          <div class="sim-note" style="margin-bottom:8px;">
            <strong>Periode ${esc(p.period)}</strong> — Status: <strong>${p.reopened ? 'Dibuka Kembali' : 'TERTUTUP'}</strong> (${esc(p.closedAt.slice(0, 10))})<br/>
            Laba/(Rugi) Bersih: <strong>${rp(p.snapshot.laba, cur)}</strong> | Modal Akhir: <strong>${rp(p.snapshot.modalAkhir, cur)}</strong> | Total Aset: <strong>${rp(p.snapshot.aset, cur)}</strong>
            ${p.reopened ? '' : ` <button type="button" class="text-danger-btn" style="margin-left:8px;" data-um-reopen="${idx}">Buka Kembali</button>`}
          </div>`).join('')
        : '<p style="font-size:.84rem;opacity:.8;">Belum ada periode yang ditutup buku.</p>';
    }
  }

  function openNewBizForm() {
    const formCard = document.getElementById('um-create-card');
    if (formCard) {
      formCard.hidden = false;
      formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function init() {
    if (!document.getElementById('view-usaha')) return;

    // Create buttons
    document.querySelectorAll('[data-um-open-create]').forEach((btn) => {
      btn.addEventListener('click', openNewBizForm);
    });
    document.getElementById('um-create-cancel')?.addEventListener('click', () => {
      document.getElementById('um-create-card').hidden = true;
    });

    // Submit Create New Business (ALL BALANCES = Rp0!)
    document.getElementById('um-create-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('um-new-name').value.trim();
      const businessType = document.getElementById('um-new-type').value;
      const sector = document.getElementById('um-new-sector').value.trim();
      const owner = document.getElementById('um-new-owner').value.trim();
      const address = document.getElementById('um-new-address').value.trim();
      const period = document.getElementById('um-new-period').value.trim() || new Date().toISOString().slice(0, 7);
      const startDate = document.getElementById('um-new-start').value || new Date().toISOString().slice(0, 10);
      const method = document.getElementById('um-new-method').value;
      const currency = document.getElementById('um-new-currency').value || 'IDR';
      const logo = document.getElementById('um-new-logo').value.trim() || '🏪';

      if (!name) return;
      const biz = {
        id: uid('biz'),
        name, businessType, sector, owner, address, period, startDate, method, currency, logo,
        createdAt: new Date().toISOString(),
        accounts: defaultCOA(businessType, method),
        transactions: [], // BENAR-BENAR NOL (Rp0)
        products: [],
        closedPeriods: []
      };
      store.businesses.push(biz);
      store.activeId = biz.id;
      saveStore(store);
      e.target.reset();
      document.getElementById('um-create-card').hidden = true;
      activeSubtab = 'ringkasan';
      renderMain();
      alert(`Usaha "${name}" berhasil dibuat dengan saldo seluruh akun Rp0!`);
    });

    // Switch active business
    document.getElementById('um-biz-select')?.addEventListener('change', (e) => {
      if (e.target.value) {
        store.activeId = e.target.value;
        editingTxId = null;
        saveStore(store);
        renderMain();
      }
    });

    // Learning mode switch
    document.querySelectorAll('[data-um-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.learningMode = btn.dataset.umMode;
        saveStore(store);
        renderMain();
      });
    });

    // Subtabs
    document.querySelectorAll('[data-umtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSubtab = btn.dataset.umtab;
        renderMain();
      });
    });

    // Template quick fill + Belajar Sambil Praktik explanation
    document.getElementById('um-tx-template')?.addEventListener('change', (e) => {
      const biz = getActiveBiz();
      if (!biz) return;
      const tpl = TX_TEMPLATES.find((t) => t.key === e.target.value);
      const learnBox = document.getElementById('um-learn-box');
      const hppWrap = document.getElementById('um-hpp-wrap');
      if (!tpl) {
        if (learnBox) learnBox.innerHTML = '';
        if (hppWrap) hppWrap.hidden = true;
        return;
      }
      const dSel = document.getElementById('um-tx-debit');
      const cSel = document.getElementById('um-tx-credit');
      if (dSel && biz.accounts.some((a) => a.code === tpl.debit)) dSel.value = tpl.debit;
      if (cSel && biz.accounts.some((a) => a.code === tpl.credit)) cSel.value = tpl.credit;
      document.getElementById('um-tx-desc').value = tpl.desc;
      if (hppWrap) hppWrap.hidden = !tpl.askHpp;
      if (learnBox) {
        learnBox.innerHTML = store.learningMode === 'pemula'
          ? `<div class="sim-note"><strong>Mode Pemula — Belajar Sambil Praktik:</strong> ${esc(tpl.learn)}</div>`
          : `<div class="sim-note" style="opacity:.85;"><strong>Mode Profesional:</strong> Debit <code>${esc(tpl.debit)}</code> | Kredit <code>${esc(tpl.credit)}</code>.</div>`;
      }
    });

    // Submit Transaction (with strict Debit=Credit validation)
    document.getElementById('um-tx-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const biz = getActiveBiz();
      if (!biz) return;
      const date = document.getElementById('um-tx-date').value;
      const ref = document.getElementById('um-tx-ref').value.trim() || `TRX-${biz.transactions.length + 1}`;
      const desc = document.getElementById('um-tx-desc').value.trim();
      const note = document.getElementById('um-tx-note').value.trim();
      const debit = document.getElementById('um-tx-debit').value;
      const credit = document.getElementById('um-tx-credit').value;
      const amount = Number(document.getElementById('um-tx-amount').value || 0);
      const hppAmount = Number(document.getElementById('um-tx-hpp')?.value || 0);

      if (isPeriodClosed(biz, date)) {
        alert(`Periode ${date.slice(0, 7)} sudah ditutup buku. Buka kembali periode terlebih dahulu jika ingin mengubah transaksi.`);
        return;
      }

      let txObj;
      if (hppAmount > 0 && biz.accounts.some((a) => a.code === '511') && biz.accounts.some((a) => a.code === '115')) {
        txObj = {
          id: editingTxId || uid('tx'),
          date, ref, desc, note,
          lines: [
            { account: debit, debit: amount, credit: 0 },
            { account: credit, debit: 0, credit: amount },
            { account: '511', debit: hppAmount, credit: 0 },
            { account: '115', debit: 0, credit: hppAmount }
          ]
        };
      } else {
        txObj = { id: editingTxId || uid('tx'), date, ref, desc, note, debit, credit, amount };
      }

      const check = window.S3RVOX_ENGINE.validateTransaction(txObj, biz.accounts);
      if (!check.valid) {
        alert(check.reason);
        return;
      }

      if (editingTxId) {
        const idx = biz.transactions.findIndex((t) => t.id === editingTxId);
        if (idx >= 0) biz.transactions[idx] = txObj;
        editingTxId = null;
        document.getElementById('um-tx-submit').textContent = 'Simpan Transaksi';
      } else {
        biz.transactions.push(txObj);
      }

      saveStore(store);
      e.target.reset();
      document.getElementById('um-tx-date').value = date;
      if (document.getElementById('um-hpp-wrap')) document.getElementById('um-hpp-wrap').hidden = true;
      renderMain();
    });

    // Jurnal actions (edit/delete)
    document.getElementById('um-jurnal-body')?.addEventListener('click', (e) => {
      const biz = getActiveBiz();
      if (!biz) return;
      const delId = e.target?.dataset?.umDel;
      const editId = e.target?.dataset?.umEdit;
      if (delId) {
        if (confirm('Hapus transaksi ini? Seluruh buku besar dan laporan akan dihitung ulang.')) {
          biz.transactions = biz.transactions.filter((t) => t.id !== delId);
          saveStore(store);
          renderMain();
        }
      } else if (editId) {
        const tx = biz.transactions.find((t) => t.id === editId);
        if (!tx) return;
        editingTxId = tx.id;
        activeSubtab = 'input';
        renderMain();
        document.getElementById('um-tx-date').value = tx.date;
        document.getElementById('um-tx-ref').value = tx.ref;
        document.getElementById('um-tx-desc').value = tx.desc;
        document.getElementById('um-tx-note').value = tx.note || '';
        const lines = window.S3RVOX_ENGINE.normalizeTxLines(tx);
        if (lines.length >= 2) {
          document.getElementById('um-tx-debit').value = lines[0].account;
          document.getElementById('um-tx-credit').value = lines[1].account;
          document.getElementById('um-tx-amount').value = lines[0].debit || lines[0].credit;
        }
        document.getElementById('um-tx-submit').textContent = 'Simpan Perubahan';
      }
    });

    // Ledger select
    document.getElementById('um-ledger-select')?.addEventListener('change', renderMain);

    // Add Custom Account
    document.getElementById('um-coa-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const biz = getActiveBiz();
      if (!biz) return;
      const code = document.getElementById('um-acc-code').value.trim();
      const name = document.getElementById('um-acc-name').value.trim();
      const type = document.getElementById('um-acc-type').value;
      if (!code || !name) return;
      if (biz.accounts.some((a) => a.code === code)) {
        alert(`Kode akun "${code}" sudah ada.`);
        return;
      }
      biz.accounts.push({ code, name, type, isCash: name.toLowerCase().includes('kas') || name.toLowerCase().includes('bank'), active: true });
      biz.accounts.sort((a, b) => a.code.localeCompare(b.code));
      saveStore(store);
      e.target.reset();
      renderMain();
    });

    // Deactivate/Reactivate Account (never hard-delete used accounts)
    document.getElementById('um-coa-body')?.addEventListener('click', (e) => {
      const code = e.target?.dataset?.umToggleAcc;
      const biz = getActiveBiz();
      if (!code || !biz) return;
      const acc = biz.accounts.find((a) => a.code === code);
      if (!acc) return;
      acc.active = acc.active === false ? true : false;
      saveStore(store);
      renderMain();
    });

    // Add Product
    document.getElementById('um-prod-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const biz = getActiveBiz();
      if (!biz) return;
      biz.products = biz.products || [];
      biz.products.push({
        id: uid('prd'),
        name: document.getElementById('um-prod-name').value.trim(),
        buyPrice: Number(document.getElementById('um-prod-buy').value || 0),
        sellPrice: Number(document.getElementById('um-prod-sell').value || 0),
        stock: Number(document.getElementById('um-prod-stock').value || 0)
      });
      saveStore(store);
      e.target.reset();
      renderMain();
    });
    document.getElementById('um-prod-body')?.addEventListener('click', (e) => {
      const id = e.target?.dataset?.umDelProd;
      const biz = getActiveBiz();
      if (!id || !biz) return;
      biz.products = (biz.products || []).filter((p) => p.id !== id);
      saveStore(store);
      renderMain();
    });

    // Tutup Buku Periode
    document.getElementById('um-close-btn')?.addEventListener('click', () => {
      const biz = getActiveBiz();
      if (!biz) return;
      const period = document.getElementById('um-close-period').value.trim();
      if (!period) return alert('Isi periode yang ingin ditutup (mis. 2026-12 atau 2026).');
      const cycle = computeBiz(biz);
      if (!cycle.totals.journalBalanced || !cycle.totals.tbBalanced || !cycle.totals.balanceSheetBalanced) {
        return alert('Tutup buku dibatalkan: masih ada jurnal atau neraca saldo yang tidak seimbang.');
      }
      biz.closedPeriods = biz.closedPeriods || [];
      biz.closedPeriods.push({
        period,
        closedAt: new Date().toISOString(),
        reopened: false,
        snapshot: {
          pendapatan: cycle.totals.pendapatan,
          hpp: cycle.totals.hpp,
          laba: cycle.totals.laba,
          modalAkhir: cycle.totals.modalAkhir,
          aset: cycle.totals.aset
        }
      });
      saveStore(store);
      renderMain();
      alert(`Periode ${period} berhasil ditutup buku! Snapshot laporan telah disimpan.`);
    });

    document.getElementById('um-closed-list')?.addEventListener('click', (e) => {
      const idx = e.target?.dataset?.umReopen;
      const biz = getActiveBiz();
      if (idx === undefined || !biz) return;
      if (confirm('Buka kembali periode yang sudah ditutup? Status ini akan tercatat di riwayat.')) {
        biz.closedPeriods[Number(idx)].reopened = true;
        biz.closedPeriods[Number(idx)].reopenedAt = new Date().toISOString();
        saveStore(store);
        renderMain();
      }
    });

    // Export CSV / Backup JSON per usaha / Print PDF
    document.getElementById('um-export-csv')?.addEventListener('click', () => {
      const biz = getActiveBiz();
      if (!biz) return;
      const csv = window.S3RVOX_ENGINE.buildTransactionsCsv(biz.name, biz.transactions, biz.accounts);
      downloadFile(csv, `${biz.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-jurnal.csv`, 'text/csv;charset=utf-8;');
    });
    document.getElementById('um-export-json')?.addEventListener('click', () => {
      const biz = getActiveBiz();
      if (!biz) return;
      downloadFile(JSON.stringify(biz, null, 2), `backup-usaha-${biz.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`, 'application/json');
    });
    document.getElementById('um-print-btn')?.addEventListener('click', () => window.print());

    renderMain();
  }

  // Expose helper for automated tests & external backup
  window.S3RVOX_USAHA_MANDIRI = { defaultCOA, TX_TEMPLATES, STORAGE_KEY };
  document.addEventListener('DOMContentLoaded', init);
})();
