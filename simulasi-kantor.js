(() => {
  const STORAGE_KEY = 's3rvox_simulasi_celebes_v1';

  const ACCOUNTS = [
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
  ];

  const DEFAULT_TX = [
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
  ];

  const rp = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const getAcc = (code) => ACCOUNTS.find((a) => a.code === code) || { code, name: code, type: 'aset' };

  function loadTx() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [...DEFAULT_TX];
  }

  function saveTx(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  let txs = loadTx();

  function computeBalances() {
    const bal = {};
    ACCOUNTS.forEach((a) => (bal[a.code] = 0));
    txs.forEach((t) => {
      const d = getAcc(t.debit);
      const c = getAcc(t.credit);
      if (d.type === 'aset' || d.type === 'beban' || d.type === 'prive') bal[d.code] += t.amount;
      else bal[d.code] -= t.amount;

      if (c.type === 'aset' || c.type === 'beban' || c.type === 'prive') bal[c.code] -= t.amount;
      else bal[c.code] += t.amount;
    });

    const kas = bal['111'] || 0;
    const bank = bal['112'] || 0;
    const piutang = bal['113'] || 0;
    const aset = ACCOUNTS.filter((a) => a.type === 'aset').reduce((s, a) => s + (bal[a.code] || 0), 0);
    const utang = ACCOUNTS.filter((a) => a.type === 'utang').reduce((s, a) => s + (bal[a.code] || 0), 0);
    const modalAwal = bal['311'] || 0;
    const prive = bal['312'] || 0;
    const pendapatan = ACCOUNTS.filter((a) => a.type === 'pendapatan').reduce((s, a) => s + (bal[a.code] || 0), 0);
    const beban = ACCOUNTS.filter((a) => a.type === 'beban').reduce((s, a) => s + (bal[a.code] || 0), 0);
    const laba = pendapatan - beban;
    const modalAkhir = modalAwal + laba - prive;
    return { bal, kas, bank, piutang, aset, utang, modalAwal, prive, pendapatan, beban, laba, modalAkhir };
  }

  function renderAll() {
    const b = computeBalances();

    // KPI Dashboard
    const kpi = document.getElementById('sim-kpi-container');
    if (kpi) {
      kpi.innerHTML = `
        <div class="sim-kpi"><span>Saldo Kas Tunai</span><strong>${rp(b.kas)}</strong></div>
        <div class="sim-kpi"><span>Saldo Bank</span><strong>${rp(b.bank)}</strong></div>
        <div class="sim-kpi"><span>Total Piutang</span><strong>${rp(b.piutang)}</strong></div>
        <div class="sim-kpi"><span>Total Utang</span><strong>${rp(b.utang)}</strong></div>
        <div class="sim-kpi"><span>Total Aset</span><strong>${rp(b.aset)}</strong></div>
        <div class="sim-kpi"><span>Total Pendapatan</span><strong>${rp(b.pendapatan)}</strong></div>
        <div class="sim-kpi"><span>Total Beban</span><strong>${rp(b.beban)}</strong></div>
        <div class="sim-kpi ${b.laba >= 0 ? 'profit' : 'loss'}"><span>${b.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</span><strong>${rp(b.laba)}</strong></div>
      `;
    }

    const eqOk = b.aset === b.utang + b.modalAkhir;
    const bsStatus = document.getElementById('sim-balance-status');
    if (bsStatus) {
      bsStatus.innerHTML = eqOk
        ? `<span class="sim-badge-ok">SEIMBANG (BALANCE)</span> <span style="font-size:0.85rem;margin-left:8px;">Aset ${rp(b.aset)} = Utang + Modal ${rp(b.utang + b.modalAkhir)}</span>`
        : `<span class="sim-badge-err">TIDAK SEIMBANG</span>`;
    }

    const cvp = document.getElementById('sim-cash-vs-profit');
    if (cvp) {
      cvp.innerHTML = `<strong>Catatan Penting:</strong> Total Uang Kas + Bank saat ini adalah <strong>${rp(b.kas + b.bank)}</strong>, sedangkan ${b.laba >= 0 ? 'Laba Bersih' : 'Rugi Bersih'} adalah <strong>${rp(b.laba)}</strong>. Keduanya berbeda karena ada transaksi modal, piutang, utang, dan pembelian aset.`;
    }

    // Jurnal Umum
    const jBody = document.getElementById('sim-jurnal-body');
    const jFoot = document.getElementById('sim-jurnal-foot');
    let totD = 0;
    let totC = 0;
    if (jBody) {
      jBody.innerHTML = txs
        .map((t) => {
          totD += t.amount;
          totC += t.amount;
          return `
            <tr>
              <td>${t.date}</td>
              <td>${t.ref}</td>
              <td>${t.desc}</td>
              <td>${getAcc(t.debit).name}</td>
              <td class="sim-num">${rp(t.amount)}</td>
              <td class="sim-num">-</td>
              <td><button type="button" class="text-danger-btn" data-del="${t.id}">Hapus</button></td>
            </tr>
            <tr>
              <td></td><td></td><td></td>
              <td style="padding-left:20px;opacity:0.85;">${getAcc(t.credit).name}</td>
              <td class="sim-num">-</td>
              <td class="sim-num">${rp(t.amount)}</td>
              <td></td>
            </tr>`;
        })
        .join('');
    }
    if (jFoot) {
      jFoot.innerHTML = `<tr><th colspan="4">TOTAL DEBIT & KREDIT</th><th class="sim-num">${rp(totD)}</th><th class="sim-num">${rp(totC)}</th><th></th></tr>`;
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
          return `<tr>
            <td>${t.date}</td><td>${t.ref}</td><td>${t.desc}</td>
            <td class="sim-num">${masuk ? rp(masuk) : '-'}</td>
            <td class="sim-num">${keluar ? rp(keluar) : '-'}</td>
            <td class="sim-num"><strong>${rp(running)}</strong></td>
          </tr>`;
        });
      kBody.innerHTML = rows.join('') || '<tr><td colspan="6">Belum ada transaksi kas/bank.</td></tr>';
    }

    // Laporan Laba Rugi
    const pnl = document.getElementById('sim-report-pnl');
    if (pnl) {
      pnl.innerHTML = `
        <div class="sim-table-wrap"><table class="sim-table">
          <tr><td>Total Pendapatan</td><td class="sim-num"><strong>${rp(b.pendapatan)}</strong></td></tr>
          <tr><td>Total Beban & HPP</td><td class="sim-num">(${rp(b.beban)})</td></tr>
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
          <tr><td>Total Utang</td><td class="sim-num">${rp(b.utang)}</td></tr>
          <tr><td>Modal Akhir</td><td class="sim-num">${rp(b.modalAkhir)}</td></tr>
          <tr><th>TOTAL UTANG + MODAL</th><th class="sim-num">${rp(b.utang + b.modalAkhir)}</th></tr>
        </table></div>`;
    }

    updateCalculators(b.kas);
  }

  function updateCalculators(saldoKasBuku) {
    const awal = Number(document.getElementById('calc-hpp-awal')?.value || 0);
    const beli = Number(document.getElementById('calc-hpp-beli')?.value || 0);
    const akhir = Number(document.getElementById('calc-hpp-akhir')?.value || 0);
    const hppOut = document.getElementById('calc-hpp-out');
    if (hppOut) hppOut.innerHTML = `HPP = Persediaan Awal + Pembelian Bersih − Persediaan Akhir = <strong>${rp(awal + beli - akhir)}</strong>`;

    const cost = Number(document.getElementById('calc-dep-cost')?.value || 0);
    const salv = Number(document.getElementById('calc-dep-salvage')?.value || 0);
    const life = Math.max(1, Number(document.getElementById('calc-dep-life')?.value || 1));
    const perTahun = (cost - salv) / life;
    const depOut = document.getElementById('calc-dep-out');
    if (depOut) depOut.innerHTML = `Penyusutan: <strong>${rp(perTahun)} / tahun</strong> atau <strong>${rp(Math.round(perTahun / 12))} / bulan</strong>`;

    const fisik = Number(document.getElementById('calc-co-fisik')?.value || 0);
    const selisih = fisik - saldoKasBuku;
    const coOut = document.getElementById('calc-co-out');
    if (coOut) {
      const ket = selisih === 0 ? 'Cocok (Tidak ada selisih)' : selisih > 0 ? `Lebih Kas ${rp(selisih)}` : `Kurang Kas ${rp(Math.abs(selisih))}`;
      coOut.innerHTML = `Saldo Kas di Buku: <strong>${rp(saldoKasBuku)}</strong> | Uang Fisik: <strong>${rp(fisik)}</strong> → <strong>${ket}</strong>`;
    }
  }

  function init() {
    const dSel = document.getElementById('sim-debit');
    const cSel = document.getElementById('sim-credit');
    if (dSel && cSel) {
      const opts = ACCOUNTS.map((a) => `<option value="${a.code}">${a.code} — ${a.name}</option>`).join('');
      dSel.innerHTML = opts;
      cSel.innerHTML = opts;
      dSel.value = '513';
      cSel.value = '112';
    }

    // Subtab switch
    document.querySelectorAll('.sim-subtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sim-subtab').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.sim-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('simpanel-' + btn.dataset.simtab)?.classList.add('active');
      });
    });

    // Submit transaksi
    document.getElementById('sim-tx-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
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
      txs.push({
        id: 't' + Date.now(),
        date: document.getElementById('sim-date').value,
        ref: document.getElementById('sim-ref').value.trim(),
        desc: document.getElementById('sim-desc').value.trim(),
        debit,
        credit,
        amount
      });
      saveTx(txs);
      renderAll();
      e.target.reset();
      alert('Transaksi berhasil disimpan ke Jurnal, Buku Kas, dan Laporan!');
    });

    // Hapus transaksi
    document.getElementById('sim-jurnal-body')?.addEventListener('click', (e) => {
      const id = e.target?.dataset?.del;
      if (!id) return;
      txs = txs.filter((t) => t.id !== id);
      saveTx(txs);
      renderAll();
    });

    // Reset
    document.getElementById('sim-reset-btn')?.addEventListener('click', () => {
      if (confirm('Kembalikan data simulasi CV Celebes Niaga Mandiri ke awal?')) {
        txs = [...DEFAULT_TX];
        saveTx(txs);
        renderAll();
      }
    });

    // Live kalkulator
    ['calc-hpp-awal', 'calc-hpp-beli', 'calc-hpp-akhir', 'calc-dep-cost', 'calc-dep-salvage', 'calc-dep-life', 'calc-co-fisik'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => updateCalculators(computeBalances().kas));
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
