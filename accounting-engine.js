// S3RVOX AI STIE V3.0 — Mesin Akuntansi Deterministik (Single Source of Truth)
// Mendukung entri sederhana ({debit, credit, amount}) maupun jurnal majemuk ({lines: [...]})
// dengan validasi ketat Debit = Kredit, buku besar, neraca saldo, laba rugi, perubahan modal,
// neraca, arus kas, dan neraca saldo setelah penutupan (Post-Closing Trial Balance).

(function (global) {
  const DEBIT_NORMAL_TYPES = new Set([
    'aset',
    'aset_lancar',
    'aset_tetap',
    'beban',
    'beban_lain',
    'prive',
    'contra_pendapatan',
    'contra_utang',
    'hpp',
    'pembelian'
  ]);

  const ASSET_TYPES = new Set(['aset', 'aset_lancar', 'aset_tetap']);
  const LIABILITY_TYPES = new Set(['utang', 'utang_lancar', 'utang_panjang']);

  function isDebitNormal(acc) {
    if (!acc) return true;
    if (acc.normal) return acc.normal === 'debit';
    return DEBIT_NORMAL_TYPES.has(acc.type);
  }

  function isAsset(acc) {
    return acc && ASSET_TYPES.has(acc.type);
  }

  function isLiability(acc) {
    return acc && LIABILITY_TYPES.has(acc.type);
  }

  function isCashLike(acc) {
    if (!acc || !isAsset(acc)) return false;
    if (acc.isCash === true) return true;
    const n = String(acc.name || '').toLowerCase();
    return n.includes('kas') || n.includes('bank') || n.includes('qris') || n.includes('petty cash');
  }

  function isBankLike(acc) {
    if (!acc || !isAsset(acc)) return false;
    const n = String(acc.name || '').toLowerCase();
    return n.includes('bank') || n.includes('qris');
  }

  function isInventoryLike(acc) {
    if (!acc || !isAsset(acc)) return false;
    return String(acc.name || '').toLowerCase().includes('persediaan');
  }

  function isReceivableLike(acc) {
    if (!acc || !isAsset(acc)) return false;
    return String(acc.name || '').toLowerCase().includes('piutang');
  }

  function isSuppliesLike(acc) {
    if (!acc || !isAsset(acc)) return false;
    return String(acc.name || '').toLowerCase().includes('perlengkapan');
  }

  function formatRp(n) {
    const val = Math.round(Number(n) || 0);
    const abs = Math.abs(val).toLocaleString('id-ID');
    return val < 0 ? `-Rp${abs}` : `Rp${abs}`;
  }

  function normalizeTxLines(tx) {
    if (Array.isArray(tx.lines) && tx.lines.length > 0) {
      return tx.lines
        .map((l) => ({
          account: String(l.account || '').trim(),
          debit: Math.max(0, Number(l.debit) || 0),
          credit: Math.max(0, Number(l.credit) || 0)
        }))
        .filter((l) => l.account && (l.debit > 0 || l.credit > 0));
    }
    const amt = Number(tx.amount || 0);
    if (amt <= 0 || !tx.debit || !tx.credit) return [];
    return [
      { account: String(tx.debit).trim(), debit: amt, credit: 0 },
      { account: String(tx.credit).trim(), debit: 0, credit: amt }
    ];
  }

  function validateTransaction(tx, accounts) {
    const accMap = new Map((accounts || []).map((a) => [a.code, a]));
    const lines = normalizeTxLines(tx);
    if (lines.length < 2) {
      return { valid: false, reason: 'Transaksi minimal harus memiliki 1 akun debit dan 1 akun kredit bernilai lebih dari 0.', totalDebit: 0, totalCredit: 0 };
    }
    let totalDebit = 0;
    let totalCredit = 0;
    for (const l of lines) {
      if (!accMap.has(l.account)) {
        return { valid: false, reason: `Kode akun "${l.account}" tidak ditemukan pada bagan akun.`, totalDebit, totalCredit };
      }
      if (l.debit > 0 && l.credit > 0) {
        return { valid: false, reason: `Baris akun "${l.account}" tidak boleh mengisi debit dan kredit sekaligus.`, totalDebit, totalCredit };
      }
      totalDebit += l.debit;
      totalCredit += l.credit;
    }
    if (Math.round(totalDebit) !== Math.round(totalCredit)) {
      return {
        valid: false,
        reason: `Jurnal tidak seimbang! Total Debit ${formatRp(totalDebit)} ≠ Total Kredit ${formatRp(totalCredit)}.`,
        totalDebit,
        totalCredit
      };
    }
    if (totalDebit <= 0) {
      return { valid: false, reason: 'Nominal transaksi harus lebih besar dari Rp0.', totalDebit, totalCredit };
    }
    return { valid: true, reason: 'OK', totalDebit, totalCredit, lines };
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

    // Cash flow buckets (direct method approximation from cash/bank lines)
    let cfOperasiIn = 0;
    let cfOperasiOut = 0;
    let cfInvestasiIn = 0;
    let cfInvestasiOut = 0;
    let cfPendanaanIn = 0;
    let cfPendanaanOut = 0;

    (transactions || []).forEach((tx) => {
      const lines = normalizeTxLines(tx);
      if (lines.length === 0) return;

      const hasCashLine = lines.some((l) => isCashLike(accMap.get(l.account)));
      const nonCashLines = lines.filter((l) => !isCashLike(accMap.get(l.account)));

      lines.forEach((line) => {
        const acc = accMap.get(line.account);
        if (!acc) return;

        if (line.debit > 0) {
          totalJournalDebit += line.debit;
          if (isDebitNormal(acc)) balances[acc.code] += line.debit;
          else balances[acc.code] -= line.debit;
          ledger[acc.code].push({
            date: tx.date,
            ref: tx.ref,
            desc: tx.desc,
            debit: line.debit,
            credit: 0,
            balance: balances[acc.code]
          });
        }
        if (line.credit > 0) {
          totalJournalCredit += line.credit;
          if (isDebitNormal(acc)) balances[acc.code] -= line.credit;
          else balances[acc.code] += line.credit;
          ledger[acc.code].push({
            date: tx.date,
            ref: tx.ref,
            desc: tx.desc,
            debit: 0,
            credit: line.credit,
            balance: balances[acc.code]
          });
        }
      });

      // Classify cash flow strictly on external cash movements (ignore Kas <-> Bank internal transfers)
      if (hasCashLine && nonCashLines.length > 0) {
        const cashDelta = lines
          .filter((l) => isCashLike(accMap.get(l.account)))
          .reduce((s, l) => s + l.debit - l.credit, 0);
        if (cashDelta !== 0) {
          const counter = accMap.get(nonCashLines[0].account);
          const cname = String(counter?.name || '').toLowerCase();
          const ctype = counter?.type || '';
          const isFinancing = ctype === 'modal' || ctype === 'prive' || (isLiability(counter) && (cname.includes('bank') || cname.includes('jangka panjang') || ctype === 'utang_panjang'));
          const isInvesting = isAsset(counter) && (ctype === 'aset_tetap' || cname.includes('tanah') || cname.includes('bangunan') || cname.includes('kendaraan') || cname.includes('peralatan') || cname.includes('mesin'));
          if (isFinancing) {
            if (cashDelta > 0) cfPendanaanIn += cashDelta;
            else cfPendanaanOut += Math.abs(cashDelta);
          } else if (isInvesting) {
            if (cashDelta > 0) cfInvestasiIn += cashDelta;
            else cfInvestasiOut += Math.abs(cashDelta);
          } else {
            if (cashDelta > 0) cfOperasiIn += cashDelta;
            else cfOperasiOut += Math.abs(cashDelta);
          }
        }
      }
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

    const sumFilter = (fn) => accounts.filter(fn).reduce((s, a) => s + (balances[a.code] || 0), 0);

    const kasTotal = sumFilter(isCashLike);
    const kasTunai = sumFilter((a) => isCashLike(a) && !isBankLike(a));
    const bank = sumFilter(isBankLike);
    const piutang = sumFilter(isReceivableLike);
    const persediaan = sumFilter(isInventoryLike);
    const perlengkapan = sumFilter(isSuppliesLike);

    const asetGross = sumFilter((a) => isAsset(a));
    const contraAset = sumFilter((a) => a.type === 'contra_aset');
    const asetRaw = asetGross - contraAset;
    const utang = sumFilter((a) => isLiability(a));
    const modalAwal = sumFilter((a) => a.type === 'modal');
    const prive = sumFilter((a) => a.type === 'prive');

    const pendapatanBruto = sumFilter((a) => a.type === 'pendapatan');
    const contraPendapatan = sumFilter((a) => a.type === 'contra_pendapatan');
    const pendapatan = pendapatanBruto - contraPendapatan;
    const pendapatanLain = sumFilter((a) => a.type === 'pendapatan_lain');
    const bebanLain = sumFilter((a) => a.type === 'beban_lain');

    const hppRecorded = sumFilter((a) => a.type === 'hpp');
    const pembelianRecorded = sumFilter((a) => a.type === 'pembelian');
    const contraPembelian = sumFilter((a) => a.type === 'contra_pembelian');
    const bebanOperasional = sumFilter((a) => a.type === 'beban');

    let hpp = hppRecorded + Math.max(0, pembelianRecorded - contraPembelian);
    let aset = asetRaw;

    if (method === 'periodik' && options.usePeriodicInventory === true) {
      const pembelian = balances['501'] || balances['511'] || pembelianRecorded || 0;
      const ongkirBeli = balances['502'] || balances['512'] || 0;
      const returBeli = balances['503'] || balances['513'] || 0;
      const potBeli = balances['504'] || balances['514'] || 0;
      const pembelianBersih = pembelian + ongkirBeli - returBeli - potBeli;
      const btud = invStart + pembelianBersih;
      hpp = btud - invEnd;
      const invAcc = accounts.find(isInventoryLike);
      const invDelta = invEnd - (invAcc ? (balances[invAcc.code] || 0) : 0);
      aset = asetRaw + invDelta;
    }

    const labaKotor = pendapatan - hpp;
    const labaOperasional = labaKotor - bebanOperasional;
    const totalBeban = hpp + bebanOperasional + bebanLain;
    const labaBersih = labaOperasional + pendapatanLain - bebanLain;
    const modalAkhir = modalAwal + labaBersih - prive;
    const liabilitasDanEkuitas = utang + modalAkhir;

    // Neraca Saldo Setelah Penutupan (hanya akun riil + Modal Akhir)
    let postCloseDebit = 0;
    let postCloseCredit = 0;
    const postClosingTrialBalance = [];
    accounts.forEach((a) => {
      if (isAsset(a) || a.type === 'contra_aset' || isLiability(a)) {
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

    const cfOperasiNet = cfOperasiIn - cfOperasiOut;
    const cfInvestasiNet = cfInvestasiIn - cfInvestasiOut;
    const cfPendanaanNet = cfPendanaanIn - cfPendanaanOut;
    const cfNetChange = cfOperasiNet + cfInvestasiNet + cfPendanaanNet;

    return {
      method,
      balances,
      ledger,
      trialBalance,
      postClosingTrialBalance,
      cashFlow: {
        operasiIn: cfOperasiIn,
        operasiOut: cfOperasiOut,
        operasiNet: cfOperasiNet,
        investasiIn: cfInvestasiIn,
        investasiOut: cfInvestasiOut,
        investasiNet: cfInvestasiNet,
        pendanaanIn: cfPendanaanIn,
        pendanaanOut: cfPendanaanOut,
        pendanaanNet: cfPendanaanNet,
        netChange: cfNetChange,
        endingCash: kasTotal
      },
      totals: {
        journalDebit: totalJournalDebit,
        journalCredit: totalJournalCredit,
        journalBalanced: Math.round(totalJournalDebit) === Math.round(totalJournalCredit),
        tbDebit,
        tbCredit,
        tbBalanced: Math.round(tbDebit) === Math.round(tbCredit),
        postCloseDebit,
        postCloseCredit,
        postCloseBalanced: Math.round(postCloseDebit) === Math.round(postCloseCredit),
        kas: kasTunai,
        bank,
        kasTotal,
        piutang,
        persediaan,
        perlengkapan,
        aset,
        utang,
        modalAwal,
        prive,
        pendapatanBruto,
        contraPendapatan,
        pendapatan,
        hpp,
        labaKotor,
        bebanOperasional,
        labaOperasional,
        pendapatanLain,
        bebanLain,
        beban: totalBeban,
        laba: labaBersih,
        modalAkhir,
        liabilitasDanEkuitas,
        balanceSheetBalanced: Math.round(aset) === Math.round(liabilitasDanEkuitas)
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
      toCsvRow(['Tanggal', 'No. Bukti', 'Keterangan', 'Kode Akun', 'Nama Akun', 'Debit (Rp)', 'Kredit (Rp)'])
    ];
    (transactions || []).forEach((t) => {
      const txLines = normalizeTxLines(t);
      txLines.forEach((l, i) => {
        lines.push(toCsvRow([
          i === 0 ? t.date : '',
          i === 0 ? t.ref : '',
          i === 0 ? t.desc : '',
          l.account,
          accMap.get(l.account) || l.account,
          l.debit || '',
          l.credit || ''
        ]));
      });
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  const API = {
    isDebitNormal,
    isAsset,
    isLiability,
    isCashLike,
    isBankLike,
    isInventoryLike,
    isReceivableLike,
    isSuppliesLike,
    formatRp,
    normalizeTxLines,
    validateTransaction,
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
