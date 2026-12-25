(() => {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rp = (n) => (window.S3RVOX_ENGINE ? window.S3RVOX_ENGINE.formatRp(n) : 'Rp' + Number(n || 0).toLocaleString('id-ID'));

  const COMPANIES = [
    {
      id: 'celebes',
      name: 'CV Celebes Niaga Mandiri (Dagang Periodik)',
      method: 'periodik',
      storageKey: 's3rvox_simulasi_celebes_v1', // Pertahankan data lama pengguna!
      accounts: [
        { code: '111', name: 'Kas', type: 'aset' },
        { code: '112', name: 'Bank', type: 'aset' },
        { code: '113', name: 'Piutang Usaha', type: 'aset' },
        { code: '114', name: 'Persediaan Barang', type: 'aset' },
        { code: '115', name: 'Perlengkapan Kantor', type: 'aset' },
        { code: '121', name: 'Peralatan Kantor', type: 'aset' },
        { code: '211', name: 'Utang Usaha', type: 'utang' },
        { code: '311', name: 'Modal Pemilik', type: 'modal' },
        { code: '312', name: 'Prive', type: 'prive' },
        { code: '411', name: 'Pendapatan Penjualan', type: 'pendapatan' },
        { code: '412', name: 'Pendapatan Jasa', type: 'pendapatan' },
        { code: '511', name: 'Harga Pokok Penjualan', type: 'beban' },
        { code: '512', name: 'Beban Gaji', type: 'beban' },
        { code: '513', name: 'Beban Listrik & Internet', type: 'beban' },
        { code: '514', name: 'Beban Sewa', type: 'beban' },
        { code: '515', name: 'Beban Operasional Lainnya', type: 'beban' }
      ],
      defaultTx: [
        { id: 't1', date: '2027-01-01', ref: 'BKM-001', desc: 'Setoran modal awal pemilik ke bank', debit: '112', credit: '311', amount: 30000000 },
        { id: 't2', date: '2027-01-02', ref: 'BKK-001', desc: 'Tarik tunai dari bank untuk kas kecil kantor', debit: '111', credit: '112', amount: 5000000 },
        { id: 't3', date: '2027-01-03', ref: 'BKK-002', desc: 'Pembelian peralatan komputer & printer', debit: '121', credit: '112', amount: 6500000 },
        { id: 't4', date: '2027-01-04', ref: 'INV-001', desc: 'Pembelian stok ATK secara kredit', debit: '114', credit: '211', amount: 8000000 },
        { id: 't5', date: '2027-01-05', ref: 'BKK-003', desc: 'Pembelian perlengkapan kantor tunai', debit: '115', credit: '111', amount: 1200000 },
        { id: 't6', date: '2027-01-07', ref: 'BKM-002', desc: 'Penjualan paket ATK tunai', debit: '111', credit: '411', amount: 4500000 },
        { id: 't7', date: '2027-01-08', ref: 'INV-002', desc: 'Penjualan ATK kredit ke instansi', debit: '113', credit: '411', amount: 6000000 },
        { id: 't8', date: '2027-01-10', ref: 'BKK-004', desc: 'Bayar listrik & internet kantor', debit: '513', credit: '112', amount: 750000 },
        { id: 't9', date: '2027-01-12', ref: 'BKM-003', desc: 'Pendapatan jasa cetak & jilid via bank', debit: '112', credit: '412', amount: 2200000 },
        { id: 't10', date: '2027-01-14', ref: 'BKK-005', desc: 'Pembayaran gaji staf administrasi', debit: '512', credit: '112', amount: 3000000 }
      ]
    },
    {
      id: 'nusantara',
      name: 'PD Nusantara Niaga (Dagang Perpetual — COA Resmi Dosen)',
      method: 'perpetual',
      storageKey: 's3rvox_simulasi_nusantara_v3',
      accounts: [
        { code: '111', name: 'Kas di Bank', type: 'aset', isCash: true },
        { code: '112', name: 'Kas Kecil', type: 'aset', isCash: true },
        { code: '113', name: 'Piutang Dagang', type: 'aset' },
        { code: '114', name: 'Cadangan Kerugian Piutang', type: 'contra_aset', normal: 'kredit' },
        { code: '115', name: 'Wesel Tagih', type: 'aset' },
        { code: '116', name: 'Persediaan Barang Dagang', type: 'aset' },
        { code: '117', name: 'Perlengkapan Toko', type: 'aset' },
        { code: '118', name: 'Perlengkapan Kantor', type: 'aset' },
        { code: '119', name: 'Asuransi Dibayar di Muka', type: 'aset' },
        { code: '120', name: 'Sewa Dibayar di Muka', type: 'aset' },
        { code: '131', name: 'Tanah', type: 'aset_tetap' },
        { code: '132', name: 'Bangunan Toko & Gudang', type: 'aset_tetap' },
        { code: '133', name: 'Akum. Peny. Bangunan', type: 'contra_aset', normal: 'kredit' },
        { code: '134', name: 'Kendaraan Operasional', type: 'aset_tetap' },
        { code: '135', name: 'Akum. Peny. Kendaraan', type: 'contra_aset', normal: 'kredit' },
        { code: '136', name: 'Peralatan Toko & Kantor', type: 'aset_tetap' },
        { code: '137', name: 'Akum. Peny. Peralatan', type: 'contra_aset', normal: 'kredit' },
        { code: '211', name: 'Utang Dagang', type: 'utang' },
        { code: '212', name: 'Wesel Bayar', type: 'utang' },
        { code: '213', name: 'Utang Gaji & Upah', type: 'utang' },
        { code: '214', name: 'Utang Beban Listrik & Utilitas', type: 'utang' },
        { code: '215', name: 'Pendapatan Sewa Diterima di Muka', type: 'utang' },
        { code: '221', name: 'Utang Bank Jangka Panjang', type: 'utang_panjang' },
        { code: '311', name: 'Modal Tuan Hendra', type: 'modal' },
        { code: '312', name: 'Prive Tuan Hendra', type: 'prive' },
        { code: '313', name: 'Ikhtisar Laba Rugi', type: 'modal' },
        { code: '411', name: 'Penjualan', type: 'pendapatan' },
        { code: '412', name: 'Retur Penjualan & PH', type: 'contra_pendapatan' },
        { code: '413', name: 'Potongan Penjualan', type: 'contra_pendapatan' },
        { code: '421', name: 'Pendapatan Sewa Gudang', type: 'pendapatan_lain' },
        { code: '422', name: 'Pendapatan Bunga', type: 'pendapatan_lain' },
        { code: '511', name: 'Beban Pokok Penjualan', type: 'hpp' },
        { code: '611', name: 'Beban Gaji & Upah Penjualan', type: 'beban' },
        { code: '612', name: 'Beban Angkut Penjualan (Freight-Out)', type: 'beban' },
        { code: '621', name: 'Beban Listrik & Utilitas', type: 'beban' },
        { code: '631', name: 'Beban Penyusutan', type: 'beban' }
      ],
      defaultTx: [
        { id: 'n1', date: '2026-12-01', ref: 'BKM-01', desc: 'Modal awal Tuan Hendra setoran bank', debit: '111', credit: '311', amount: 150000000 },
        { id: 'n2', date: '2026-12-02', ref: 'INV-01', desc: 'Beli barang dagang kredit + Freight-In (FOB Shipping Point)', debit: '116', credit: '211', amount: 46250000 },
        { id: 'n3', date: '2026-12-04', ref: 'FJ-01', desc: 'Penjualan kredit CV Pelita Jaya (harga jual)', debit: '113', credit: '411', amount: 64000000 },
        { id: 'n4', date: '2026-12-04', ref: 'FJ-01B', desc: 'Pengakuan Beban Pokok Penjualan (COGS) metode perpetual', debit: '511', credit: '116', amount: 38400000 },
        { id: 'n5', date: '2026-12-04', ref: 'BKK-01', desc: 'Beban angkut penjualan (Freight-Out / FOB Destination)', debit: '612', credit: '111', amount: 950000 },
        { id: 'n6', date: '2026-12-08', ref: 'NK-01', desc: 'Retur penjualan CV Pelita Jaya (harga jual)', debit: '412', credit: '113', amount: 4000000 },
        { id: 'n7', date: '2026-12-08', ref: 'NK-01B', desc: 'Pengembalian barang layak jual ke gudang (COGS)', debit: '116', credit: '511', amount: 2400000 },
        { id: 'n8', date: '2026-12-31', ref: 'AJP-01', desc: 'Selisih persediaan (Inventory Shrinkage: buku − fisik)', debit: '511', credit: '116', amount: 1590000 }
      ]
    },
    {
      id: 'rini',
      name: 'Rini Bakehouse (UMKM Kuliner)',
      method: 'periodik',
      storageKey: 's3rvox_simulasi_rini_v2',
      accounts: [
        { code: '111', name: 'Kas Tunai', type: 'aset' },
        { code: '112', name: 'Rekening Bank / QRIS', type: 'aset' },
        { code: '114', name: 'Persediaan Bahan Baku', type: 'aset' },
        { code: '121', name: 'Peralatan Oven & Mixer', type: 'aset' },
        { code: '211', name: 'Utang Pemasok', type: 'utang' },
        { code: '311', name: 'Modal Rini', type: 'modal' },
        { code: '312', name: 'Prive', type: 'prive' },
        { code: '411', name: 'Penjualan Roti & Kue', type: 'pendapatan' },
        { code: '511', name: 'HPP Bahan Baku', type: 'hpp' },
        { code: '512', name: 'Beban Listrik & Gas', type: 'beban' },
        { code: '513', name: 'Beban Kemasan', type: 'beban' }
      ],
      defaultTx: [
        { id: 'r1', date: '2027-01-01', ref: 'BKM-01', desc: 'Setoran modal awal usaha', debit: '111', credit: '311', amount: 15000000 },
        { id: 'r2', date: '2027-01-02', ref: 'BKK-01', desc: 'Pembelian oven listrik & mixer', debit: '121', credit: '111', amount: 6000000 },
        { id: 'r3', date: '2027-01-03', ref: 'BKK-02', desc: 'Belanja tepung, telur, mentega', debit: '114', credit: '111', amount: 2500000 },
        { id: 'r4', date: '2027-01-05', ref: 'BKM-02', desc: 'Penjualan paket kue tunai & QRIS', debit: '112', credit: '411', amount: 3200000 },
        { id: 'r5', date: '2027-01-05', ref: 'MEM-01', desc: 'Pemakaian bahan baku produksi', debit: '511', credit: '114', amount: 1400000 },
        { id: 'r6', date: '2027-01-06', ref: 'BKK-03', desc: 'Beli kotak kemasan & stiker', debit: '513', credit: '111', amount: 350000 }
      ]
    },
    {
      id: 'studio',
      name: 'Studio Cetak Makassar (Perusahaan Jasa)',
      method: 'jasa',
      storageKey: 's3rvox_simulasi_studio_v2',
      accounts: [
        { code: '111', name: 'Kas', type: 'aset' },
        { code: '112', name: 'Bank', type: 'aset' },
        { code: '113', name: 'Piutang Usaha', type: 'aset' },
        { code: '115', name: 'Perlengkapan Cetak', type: 'aset' },
        { code: '121', name: 'Mesin Printer', type: 'aset' },
        { code: '211', name: 'Utang Usaha', type: 'utang' },
        { code: '311', name: 'Modal Pemilik', type: 'modal' },
        { code: '312', name: 'Prive', type: 'prive' },
        { code: '411', name: 'Pendapatan Jasa Desain & Cetak', type: 'pendapatan' },
        { code: '512', name: 'Beban Gaji', type: 'beban' },
        { code: '513', name: 'Beban Listrik & Internet', type: 'beban' }
      ],
      defaultTx: [
        { id: 's1', date: '2027-01-01', ref: 'BKM-01', desc: 'Setoran modal awal ke bank', debit: '112', credit: '311', amount: 25000000 },
        { id: 's2', date: '2027-01-02', ref: 'BKK-01', desc: 'Beli mesin printer digital', debit: '121', credit: '112', amount: 12000000 },
        { id: 's3', date: '2027-01-04', ref: 'INV-01', desc: 'Pendapatan jasa cetak spanduk kredit', debit: '113', credit: '411', amount: 3500000 },
        { id: 's4', date: '2027-01-06', ref: 'BKM-02', desc: 'Pendapatan jasa desain brosur transfer', debit: '112', credit: '411', amount: 2200000 },
        { id: 's5', date: '2027-01-10', ref: 'BKK-02', desc: 'Bayar listrik dan internet studio', debit: '513', credit: '112', amount: 850000 }
      ]
    }
  ];

  let activeCompanyId = 'celebes';
  let editingTxId = null;
  let activeLedgerCode = '';

  const getCompany = () => COMPANIES.find((c) => c.id === activeCompanyId) || COMPANIES[0];
  const getAcc = (comp, code) => comp.accounts.find((a) => a.code === code) || { code, name: code, type: 'aset' };

  function loadTx(comp) {
    try {
      const raw = localStorage.getItem(comp.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [...comp.defaultTx];
  }

  function saveTx(comp, list) {
    localStorage.setItem(comp.storageKey, JSON.stringify(list));
  }

  let txs = [];

  function populateAccountSelects() {
    const comp = getCompany();
    const dSel = document.getElementById('sim-debit');
    const cSel = document.getElementById('sim-credit');
    const lSel = document.getElementById('sim-ledger-select');
    const opts = comp.accounts.map((a) => `<option value="${esc(a.code)}">${esc(a.code)} — ${esc(a.name)}</option>`).join('');
    if (dSel && cSel) {
      dSel.innerHTML = opts;
      cSel.innerHTML = opts;
      dSel.value = comp.accounts[0]?.code || '111';
      cSel.value = comp.accounts[1]?.code || comp.accounts[0]?.code || '112';
    }
    if (lSel) {
      lSel.innerHTML = opts;
      activeLedgerCode = comp.accounts[0]?.code || '111';
      lSel.value = activeLedgerCode;
    }
  }

  function renderAll() {
    const comp = getCompany();
    const cycle = window.S3RVOX_ENGINE.computeFullCycle(comp.accounts, txs, { method: comp.method });
    const b = cycle.totals;

    const compLabel = document.getElementById('sim-company-label');
    if (compLabel) compLabel.textContent = `${comp.name} — Metode: ${comp.method.toUpperCase()}`;

    // KPI Dashboard
    const kpi = document.getElementById('sim-kpi-container');
    if (kpi) {
      kpi.innerHTML = `
        <div class="sim-kpi"><span>Saldo Kas Tunai</span><strong>${rp(b.kas)}</strong></div>
        <div class="sim-kpi"><span>Saldo Bank</span><strong>${rp(b.bank)}</strong></div>
        <div class="sim-kpi"><span>Total Piutang</span><strong>${rp(b.piutang)}</strong></div>
        <div class="sim-kpi"><span>Total Utang</span><strong>${rp(b.utang)}</strong></div>
        <div class="sim-kpi"><span>Total Aset</span><strong>${rp(b.aset)}</strong></div>
        <div class="sim-kpi"><span>Pendapatan Bersih</span><strong>${rp(b.pendapatan)}</strong></div>
        <div class="sim-kpi"><span>Total Beban &amp; HPP</span><strong>${rp(b.beban)}</strong></div>
        <div class="sim-kpi ${b.laba >= 0 ? 'profit' : 'loss'}"><span>${b.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</span><strong>${rp(b.laba)}</strong></div>
      `;
    }

    const bsStatus = document.getElementById('sim-balance-status');
    if (bsStatus) {
      bsStatus.innerHTML = b.balanceSheetBalanced && b.journalBalanced && b.tbBalanced
        ? `<span class="sim-badge-ok">SEIMBANG (BALANCE)</span> <span style="font-size:0.84rem;margin-left:8px;">Jurnal: ${rp(b.journalDebit)} | Neraca Saldo: ${rp(b.tbDebit)} | Aset = Utang + Modal: ${rp(b.aset)}</span>`
        : `<span class="sim-badge-err">TIDAK SEIMBANG — PERIKSA TRANSAKSI</span>`;
    }

    const cvp = document.getElementById('sim-cash-vs-profit');
    if (cvp) {
      cvp.innerHTML = `<strong>Catatan Analisis:</strong> Total Kas + Bank adalah <strong>${rp(b.kas + b.bank)}</strong>, sedangkan ${b.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'} adalah <strong>${rp(b.laba)}</strong>. Perbedaan terjadi akibat transaksi modal, piutang, utang, dan pembelian aset tetap.`;
    }

    // Jurnal Umum
    const jBody = document.getElementById('sim-jurnal-body');
    const jFoot = document.getElementById('sim-jurnal-foot');
    if (jBody) {
      jBody.innerHTML = txs
        .map((t) => `
          <tr>
            <td>${esc(t.date)}</td>
            <td>${esc(t.ref)}</td>
            <td>${esc(t.desc)}</td>
            <td>${esc(getAcc(comp, t.debit).name)}</td>
            <td class="sim-num">${rp(t.amount)}</td>
            <td class="sim-num">-</td>
            <td style="white-space:nowrap;">
              <button type="button" class="text-danger-btn" style="color:var(--blue);margin-right:6px;" data-edit="${esc(t.id)}">Edit</button>
              <button type="button" class="text-danger-btn" data-del="${esc(t.id)}">Hapus</button>
            </td>
          </tr>
          <tr>
            <td></td><td></td><td></td>
            <td style="padding-left:20px;opacity:0.85;">${esc(getAcc(comp, t.credit).name)}</td>
            <td class="sim-num">-</td>
            <td class="sim-num">${rp(t.amount)}</td>
            <td></td>
          </tr>`
        ).join('');
    }
    if (jFoot) {
      jFoot.innerHTML = `<tr><th colspan="4">TOTAL DEBIT &amp; KREDIT</th><th class="sim-num">${rp(b.journalDebit)}</th><th class="sim-num">${rp(b.journalCredit)}</th><th></th></tr>`;
    }

    // Buku Kas & Bank
    const kBody = document.getElementById('sim-kas-body');
    if (kBody) {
      let running = 0;
      const rows = txs
        .filter((t) => t.debit === '111' || t.debit === '112' || t.credit === '111' || t.credit === '112')
        .map((t) => {
          const isIn = t.debit === '111' || t.debit === '112';
          const isOut = t.credit === '111' || t.credit === '112';
          const masuk = isIn ? t.amount : 0;
          const keluar = isOut ? t.amount : 0;
          running += masuk - keluar;
          const note = (isIn && isOut) ? ' <small style="opacity:.75;">(Transfer internal)</small>' : '';
          return `<tr>
            <td>${esc(t.date)}</td><td>${esc(t.ref)}</td><td>${esc(t.desc)}${note}</td>
            <td class="sim-num">${masuk ? rp(masuk) : '-'}</td>
            <td class="sim-num">${keluar ? rp(keluar) : '-'}</td>
            <td class="sim-num"><strong>${rp(running)}</strong></td>
          </tr>`;
        });
      kBody.innerHTML = rows.join('') || '<tr><td colspan="6">Belum ada transaksi kas/bank.</td></tr>';
    }

    // Buku Besar per Akun
    const lBody = document.getElementById('sim-ledger-body');
    if (lBody) {
      const entries = cycle.ledger[activeLedgerCode] || [];
      lBody.innerHTML = entries.length
        ? entries.map((e) => `
          <tr>
            <td>${esc(e.date)}</td>
            <td>${esc(e.ref)}</td>
            <td>${esc(e.desc)}</td>
            <td class="sim-num">${e.debit ? rp(e.debit) : '-'}</td>
            <td class="sim-num">${e.credit ? rp(e.credit) : '-'}</td>
            <td class="sim-num"><strong>${rp(e.balance)}</strong></td>
          </tr>`).join('')
        : '<tr><td colspan="6" style="opacity:.75;">Belum ada mutasi pada akun ini.</td></tr>';
    }

    // Neraca Saldo
    const tbBody = document.getElementById('sim-tb-body');
    const tbFoot = document.getElementById('sim-tb-foot');
    if (tbBody) {
      tbBody.innerHTML = cycle.trialBalance.map((row) => `
        <tr>
          <td>${esc(row.code)}</td>
          <td>${esc(row.name)}</td>
          <td class="sim-num">${row.debit ? rp(row.debit) : '-'}</td>
          <td class="sim-num">${row.credit ? rp(row.credit) : '-'}</td>
        </tr>`).join('');
    }
    if (tbFoot) {
      tbFoot.innerHTML = `<tr><th colspan="2">TOTAL NERACA SALDO (${b.tbBalanced ? 'SEIMBANG' : 'SELISIH'})</th><th class="sim-num">${rp(b.tbDebit)}</th><th class="sim-num">${rp(b.tbCredit)}</th></tr>`;
    }

    // Laporan Laba Rugi
    const pnl = document.getElementById('sim-report-pnl');
    if (pnl) {
      pnl.innerHTML = `
        <div class="sim-table-wrap"><table class="sim-table">
          <tr><td>Total Pendapatan Bersih</td><td class="sim-num"><strong>${rp(b.pendapatan)}</strong></td></tr>
          <tr><td>${comp.method === 'perpetual' ? 'Beban Pokok Penjualan (COGS)' : 'Harga Pokok Penjualan (HPP)'}</td><td class="sim-num">(${rp(b.hpp)})</td></tr>
          <tr><td>Beban Operasional</td><td class="sim-num">(${rp(b.bebanOperasional)})</td></tr>
          <tr><th>${b.laba >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH'}</th><th class="sim-num">${rp(b.laba)}</th></tr>
        </table></div>`;
    }

    // Perubahan Modal
    const eq = document.getElementById('sim-report-equity');
    if (eq) {
      eq.innerHTML = `
        <div class="sim-table-wrap"><table class="sim-table">
          <tr><td>Modal Awal</td><td class="sim-num">${rp(b.modalAwal)}</td></tr>
          <tr><td>Laba / (Rugi) Bersih</td><td class="sim-num">${rp(b.laba)}</td></tr>
          <tr><td>Prive (Penarikan Pemilik)</td><td class="sim-num">(${rp(b.prive)})</td></tr>
          <tr><th>MODAL AKHIR</th><th class="sim-num">${rp(b.modalAkhir)}</th></tr>
        </table></div>`;
    }

    // Neraca
    const bs = document.getElementById('sim-report-bs');
    if (bs) {
      bs.innerHTML = `
        <div class="sim-table-wrap"><table class="sim-table">
          <tr><td>Total Aset</td><td class="sim-num"><strong>${rp(b.aset)}</strong></td></tr>
          <tr><td>Total Liabilitas (Utang)</td><td class="sim-num">${rp(b.utang)}</td></tr>
          <tr><td>Modal Akhir</td><td class="sim-num">${rp(b.modalAkhir)}</td></tr>
          <tr><th>TOTAL LIABILITAS + MODAL</th><th class="sim-num">${rp(b.liabilitasDanEkuitas)}</th></tr>
        </table></div>`;
    }

    // Neraca Saldo Setelah Penutupan
    const pcBody = document.getElementById('sim-postclose-body');
    if (pcBody) {
      pcBody.innerHTML = cycle.postClosingTrialBalance.map((row) => `
        <tr>
          <td>${esc(row.code)}</td>
          <td>${esc(row.name)}</td>
          <td class="sim-num">${row.debit ? rp(row.debit) : '-'}</td>
          <td class="sim-num">${row.credit ? rp(row.credit) : '-'}</td>
        </tr>`).join('') + `<tr><th colspan="2">TOTAL (${b.postCloseBalanced ? 'SEIMBANG' : 'SELISIH'})</th><th class="sim-num">${rp(b.postCloseDebit)}</th><th class="sim-num">${rp(b.postCloseCredit)}</th></tr>`;
    }

    updateCalculators(b.kas, b.bank);
  }

  function updateCalculators(saldoKasBuku, saldoBankBuku) {
    const hppRes = window.S3RVOX_ENGINE.calcHPPPeriodik({
      persAwal: Number(document.getElementById('calc-hpp-awal')?.value || 0),
      pembelian: Number(document.getElementById('calc-hpp-beli')?.value || 0),
      ongkirBeli: Number(document.getElementById('calc-hpp-ongkir')?.value || 0),
      returBeli: Number(document.getElementById('calc-hpp-retur')?.value || 0),
      potBeli: Number(document.getElementById('calc-hpp-pot')?.value || 0),
      persAkhir: Number(document.getElementById('calc-hpp-akhir')?.value || 0)
    });
    const hppOut = document.getElementById('calc-hpp-out');
    if (hppOut) {
      hppOut.innerHTML = `Pembelian Bersih: <strong>${rp(hppRes.pembelianBersih)}</strong> | BTUD: <strong>${rp(hppRes.btud)}</strong><br/>HPP = <strong>${rp(hppRes.hpp)}</strong>`;
    }

    const depRes = window.S3RVOX_ENGINE.calcStraightLineDep(
      document.getElementById('calc-dep-cost')?.value || 0,
      document.getElementById('calc-dep-salvage')?.value || 0,
      document.getElementById('calc-dep-life')?.value || 1
    );
    const depOut = document.getElementById('calc-dep-out');
    if (depOut) depOut.innerHTML = `Penyusutan: <strong>${rp(depRes.perTahun)} / tahun</strong> atau <strong>${rp(depRes.perBulan)} / bulan</strong>`;

    const fisik = Number(document.getElementById('calc-co-fisik')?.value || 0);
    const selisih = fisik - saldoKasBuku;
    const coOut = document.getElementById('calc-co-out');
    if (coOut) {
      const ket = selisih === 0 ? 'Cocok (Tidak ada selisih)' : selisih > 0 ? `Lebih Kas ${rp(selisih)}` : `Kurang Kas ${rp(Math.abs(selisih))}`;
      coOut.innerHTML = `Saldo Kas di Buku: <strong>${rp(saldoKasBuku)}</strong> | Uang Fisik: <strong>${rp(fisik)}</strong> → <strong>${ket}</strong>`;
    }

    const recEl = document.getElementById('calc-rec-out');
    if (recEl) {
      const rec = window.S3RVOX_ENGINE.calcBankRecon({
        saldoBuku: Number(document.getElementById('calc-rec-buku')?.value || saldoBankBuku || 0),
        bunga: Number(document.getElementById('calc-rec-bunga')?.value || 0),
        admin: Number(document.getElementById('calc-rec-admin')?.value || 0),
        saldoBank: Number(document.getElementById('calc-rec-bank')?.value || 0),
        depositInTransit: Number(document.getElementById('calc-rec-dit')?.value || 0),
        outstandingCheck: Number(document.getElementById('calc-rec-oc')?.value || 0)
      });
      recEl.innerHTML = `Buku Disesuaikan: <strong>${rp(rec.bukuAdj)}</strong> | Bank Disesuaikan: <strong>${rp(rec.bankAdj)}</strong> → <strong>${rec.balanced ? 'COCOK / SEIMBANG' : 'Selisih ' + rp(rec.selisih)}</strong>`;
    }
  }

  function exportCsv() {
    const comp = getCompany();
    const csv = window.S3RVOX_ENGINE.buildTransactionsCsv(comp.name, txs, comp.accounts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `s3rvox-${comp.id}-transaksi.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function init() {
    if (!document.getElementById('view-simulasi') || !window.S3RVOX_ENGINE) return;

    const compSel = document.getElementById('sim-company-select');
    if (compSel) {
      compSel.innerHTML = COMPANIES.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
      compSel.value = activeCompanyId;
      compSel.addEventListener('change', (e) => {
        activeCompanyId = e.target.value;
        editingTxId = null;
        txs = loadTx(getCompany());
        populateAccountSelects();
        renderAll();
      });
    }

    txs = loadTx(getCompany());
    populateAccountSelects();

    document.getElementById('sim-ledger-select')?.addEventListener('change', (e) => {
      activeLedgerCode = e.target.value;
      renderAll();
    });

    document.querySelectorAll('.sim-subtab').forEach((btn) => {
      if (!btn.dataset.simtab) return;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sim-subtab[data-simtab]').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.sim-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('simpanel-' + btn.dataset.simtab)?.classList.add('active');
      });
    });

    document.getElementById('sim-tx-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const comp = getCompany();
      const debit = document.getElementById('sim-debit').value;
      const credit = document.getElementById('sim-credit').value;
      const amount = Number(document.getElementById('sim-amount').value);
      if (debit === credit) {
        alert('Akun Debit dan Kredit tidak boleh sama!');
        return;
      }
      if (!amount || amount <= 0) {
        alert('Nominal harus lebih dari 0.');
        return;
      }
      const entry = {
        id: editingTxId || 't' + Date.now(),
        date: document.getElementById('sim-date').value,
        ref: document.getElementById('sim-ref').value.trim(),
        desc: document.getElementById('sim-desc').value.trim(),
        debit,
        credit,
        amount
      };
      if (editingTxId) {
        txs = txs.map((item) => (item.id === editingTxId ? entry : item));
        editingTxId = null;
        document.getElementById('sim-submit-btn').textContent = 'Simpan ke Jurnal & Laporan';
      } else {
        txs.push(entry);
      }
      saveTx(comp, txs);
      renderAll();
      e.target.reset();
      alert('Transaksi berhasil disimpan ke Jurnal, Buku Besar, Neraca Saldo, dan Laporan!');
    });

    document.getElementById('sim-jurnal-body')?.addEventListener('click', (e) => {
      const editId = e.target?.dataset?.edit;
      if (editId) {
        const tx = txs.find((x) => x.id === editId);
        if (!tx) return;
        editingTxId = tx.id;
        document.getElementById('sim-date').value = tx.date;
        document.getElementById('sim-ref').value = tx.ref;
        document.getElementById('sim-desc').value = tx.desc;
        document.getElementById('sim-debit').value = tx.debit;
        document.getElementById('sim-credit').value = tx.credit;
        document.getElementById('sim-amount').value = tx.amount;
        const submitBtn = document.getElementById('sim-submit-btn');
        if (submitBtn) submitBtn.textContent = 'Perbarui Transaksi';
        document.querySelector('.sim-subtab[data-simtab="input"]')?.click();
        return;
      }
      const id = e.target?.dataset?.del;
      if (!id) return;
      if (!confirm('Hapus transaksi ini dari Jurnal dan seluruh Laporan?')) return;
      txs = txs.filter((t) => t.id !== id);
      saveTx(getCompany(), txs);
      renderAll();
    });

    document.getElementById('sim-reset-btn')?.addEventListener('click', () => {
      const comp = getCompany();
      if (confirm(`Kembalikan data simulasi ${comp.name} ke awal?`)) {
        txs = [...comp.defaultTx];
        saveTx(comp, txs);
        renderAll();
      }
    });

    document.getElementById('sim-export-csv')?.addEventListener('click', exportCsv);
    document.getElementById('sim-print-pdf')?.addEventListener('click', () => window.print());

    [
      'calc-hpp-awal', 'calc-hpp-beli', 'calc-hpp-ongkir', 'calc-hpp-retur', 'calc-hpp-pot', 'calc-hpp-akhir',
      'calc-dep-cost', 'calc-dep-salvage', 'calc-dep-life', 'calc-co-fisik',
      'calc-rec-buku', 'calc-rec-bunga', 'calc-rec-admin', 'calc-rec-bank', 'calc-rec-dit', 'calc-rec-oc'
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        const comp = getCompany();
        const b = window.S3RVOX_ENGINE.computeFullCycle(comp.accounts, txs, { method: comp.method }).totals;
        updateCalculators(b.kas, b.bank);
      });
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
