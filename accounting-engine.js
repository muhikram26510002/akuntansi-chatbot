// S3RVOX AI STIE V2.0 — Mesin Akuntansi Deterministik (Single Source of Truth)
// Seluruh perhitungan saldo, buku besar, neraca saldo, laba rugi, ekuitas, neraca,
// dan neraca saldo setelah penutupan berasal dari daftar transaksi yang sama.

(function (global) {
  const DEBIT_NORMAL_TYPES = new Set(['aset', 'beban', 'prive', 'contra_pendapatan', 'hpp']);

  function isDebitNormal(acc) {
    if (!acc) return true;
    if (acc.normal) return acc.normal === 'debit';
    return DEBIT_NORMAL_TYPES.has(acc.type);
  }

  function formatRp(n) {
    const val = Math.round(Number(n) || 0);
    const abs = Math.abs(val).toLocaleString('id-ID');
    return val < 0 ? `-Rp${abs}` : `Rp${abs}`;
  }

  function computeFullCycle(accounts, transactions, options = {}) {
    const method = options.method || 'periodik'; // 'jasa' | 'periodik' | 'perpetual'
    const invStart = Number(options.inventoryStart || 0);
    const invEnd = Number(options.inventoryEnd || 0);

    const accMap = new Map();
    accounts.forEach((a) => accMap.set(a.code, a));

    const balances = {};
    const ledger = {};
    accounts.forEach((a) => {
      balances[a.code] = 0;
      ledger[a.code] = [];
    });

    let totalJournalDebit = 0;
    let totalJournalCredit = 0;

    transactions.forEach((tx) => {
      const amount = Number(tx.amount || 0);
      if (amount <= 0) return;

      const dAcc = accMap.get(tx.debit);
      const cAcc = accMap.get(tx.credit);
      if (!dAcc || !cAcc) return;

      totalJournalDebit += amount;
      totalJournalCredit += amount;

      // Debit side
      if (isDebitNormal(dAcc)) balances[dAcc.code] += amount;
      else balances[dAcc.code] -= amount;
      ledger[dAcc.code].push({
        date: tx.date,
        ref: tx.ref,
        desc: tx.desc,
        debit: amount,
        credit: 0,
        balance: balances[dAcc.code]
      });

      // Credit side
      if (isDebitNormal(cAcc)) balances[cAcc.code] -= amount;
      else balances[cAcc.code] += amount;
      ledger[cAcc.code].push({
        date: tx.date,
        ref: tx.ref,
        desc: tx.desc,
        debit: 0,
        credit: amount,
        balance: balances[cAcc.code]
      });
    });

    // Neraca Saldo (Trial Balance)
    let tbDebit = 0;
    let tbCredit = 0;
    const trialBalance = accounts
      .map((a) => {
        const bal = balances[a.code] || 0;
        const dn = isDebitNormal(a);
        const debit = (dn && bal >= 0) || (!dn && bal < 0) ? Math.abs(bal) : 0;
        const credit = (!dn && bal >= 0) || (dn && bal < 0) ? Math.abs(bal) : 0;
        tbDebit += debit;
        tbCredit += credit;
        return { code: a.code, name: a.name, type: a.type, debit, credit, rawBalance: bal };
      })
      .filter((row) => row.debit !== 0 || row.credit !== 0);

    // Agregasi Aset, Utang, Modal, Prive, Pendapatan, Beban
    const sumByType = (t) =>
      accounts.filter((a) => a.type === t).reduce((s, a) => s + (balances[a.code] || 0), 0);

    const kas = balances['111'] || 0;
    const bank = balances['112'] || 0;
    const piutang = balances['113'] || 0;
    const asetRaw = sumByType('aset') - sumByType('contra_aset');
    const utang = sumByType('utang');
    const modalAwal = balances['311'] || 0;
    const prive = balances['312'] || 0;
    const pendapatan = sumByType('pendapatan') - sumByType('contra_pendapatan');
    const hppRecorded = sumByType('hpp');
    const bebanOperasional = sumByType('beban');

    let totalBeban = bebanOperasional + hppRecorded;
    let hpp = hppRecorded;
    let aset = asetRaw;

    // Jika metode periodik & ada input persediaan akhir manual (opsional)
    if (method === 'periodik' && options.usePeriodicInventory === true) {
      const pembelian = balances['501'] || 0;
      const ongkirBeli = balances['502'] || 0;
      const returBeli = balances['503'] || 0;
      const potBeli = balances['504'] || 0;
      const pembelianBersih = pembelian + ongkirBeli - returBeli - potBeli;
      const btud = invStart + pembelianBersih;
      hpp = btud - invEnd;
      totalBeban = bebanOperasional + hpp;
      // Sesuaikan nilai aset persediaan ke invEnd
      const invCode = '114';
      const invDelta = invEnd - (balances[invCode] || 0);
      aset = asetRaw + invDelta;
    }

    const labaBersih = pendapatan - totalBeban;
    const modalAkhir = modalAwal + labaBersih - prive;
    const liabilitasDanEkuitas = utang + modalAkhir;

    // Neraca Saldo Setelah Penutupan (hanya akun riil + Modal Akhir)
    let postCloseDebit = 0;
    let postCloseCredit = 0;
    const postClosingTrialBalance = [];
    accounts.forEach((a) => {
      if (['aset', 'contra_aset', 'utang'].includes(a.type)) {
        const bal = balances[a.code] || 0;
        if (bal === 0) return;
        const dn = isDebitNormal(a);
        const debit = (dn && bal >= 0) || (!dn && bal < 0) ? Math.abs(bal) : 0;
        const credit = (!dn && bal >= 0) || (dn && bal < 0) ? Math.abs(bal) : 0;
        postCloseDebit += debit;
        postCloseCredit += credit;
        postClosingTrialBalance.push({ code: a.code, name: a.name, debit, credit });
      }
    });
    if (modalAkhir !== 0) {
      const debit = modalAkhir < 0 ? Math.abs(modalAkhir) : 0;
      const credit = modalAkhir >= 0 ? Math.abs(modalAkhir) : 0;
      postCloseDebit += debit;
      postCloseCredit += credit;
      postClosingTrialBalance.push({ code: '311', name: 'Modal Akhir (Setelah Penutupan)', debit, credit });
    }

    return {
      method,
      balances,
      ledger,
      trialBalance,
      postClosingTrialBalance,
      totals: {
        journalDebit: totalJournalDebit,
        journalCredit: totalJournalCredit,
        journalBalanced: totalJournalDebit === totalJournalCredit,
        tbDebit,
        tbCredit,
        tbBalanced: tbDebit === tbCredit,
        postCloseDebit,
        postCloseCredit,
        postCloseBalanced: postCloseDebit === postCloseCredit,
        kas,
        bank,
        piutang,
        aset,
        utang,
        modalAwal,
        prive,
        pendapatan,
        hpp,
        bebanOperasional,
        beban: totalBeban,
        laba: labaBersih,
        modalAkhir,
        liabilitasDanEkuitas,
        balanceSheetBalanced: aset === liabilitasDanEkuitas
      }
    };
  }

  function calcHPPPeriodik({ persAwal = 0, pembelian = 0, ongkirBeli = 0, returBeli = 0, potBeli = 0, persAkhir = 0 }) {
    const pembelianBersih = Number(pembelian) + Number(ongkirBeli) - Number(returBeli) - Number(potBeli);
    const btud = Number(persAwal) + pembelianBersih;
    const hpp = btud - Number(persAkhir);
    return { pembelianBersih, btud, hpp };
  }

  function calcStraightLineDep(cost, salvage, lifeYears) {
    const safeLife = Math.max(1, Number(lifeYears) || 1);
    const perTahun = (Number(cost) - Number(salvage)) / safeLife;
    return { perTahun, perBulan: Math.round(perTahun / 12) };
  }

  function calcBankRecon({ saldoBuku = 0, bunga = 0, admin = 0, cekKosong = 0, saldoBank = 0, depositInTransit = 0, outstandingCheck = 0 }) {
    const bukuAdj = Number(saldoBuku) + Number(bunga) - Number(admin) - Number(cekKosong);
    const bankAdj = Number(saldoBank) + Number(depositInTransit) - Number(outstandingCheck);
    return { bukuAdj, bankAdj, selisih: bankAdj - bukuAdj, balanced: bukuAdj === bankAdj };
  }

  function toCsvRow(cells) {
    return cells.map((c) => {
      const s = String(c ?? '').replace(/"/g, '""');
      return `"${s}"`;
    }).join(',');
  }

  function buildTransactionsCsv(companyName, transactions, accounts) {
    const accMap = new Map(accounts.map((a) => [a.code, a.name]));
    const lines = [
      toCsvRow(['Perusahaan', companyName]),
      toCsvRow(['Tanggal', 'No. Bukti', 'Keterangan', 'Kode Debit', 'Akun Debit', 'Kode Kredit', 'Akun Kredit', 'Nominal (Rp)'])
    ];
    transactions.forEach((t) => {
      lines.push(toCsvRow([
        t.date, t.ref, t.desc,
        t.debit, accMap.get(t.debit) || t.debit,
        t.credit, accMap.get(t.credit) || t.credit,
        t.amount
      ]));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  const API = {
    isDebitNormal,
    formatRp,
    computeFullCycle,
    calcHPPPeriodik,
    calcStraightLineDep,
    calcBankRecon,
    buildTransactionsCsv
  };

  global.S3RVOX_ENGINE = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
