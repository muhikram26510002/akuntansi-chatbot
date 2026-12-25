// S3RVOX AI STIE V3.0 — Comprehensive Audit & Verification Suite
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const jsFiles = [
  'accounting-engine.js',
  'script.js',
  'guru-ai.js',
  'simulasi-kantor.js',
  'curriculum-data.js',
  'question-bank-data.js',
  'learning-center.js',
  'v2-modules.js',
  'usaha-mandiri.js',
  'perpustakaan-dosen.js',
  'sw.js',
  'api/chat.js'
];

// 1. Syntax checks
jsFiles.forEach((f) => {
  execFileSync('node', ['--check', path.join(root, f)]);
});
console.log('[PASS] Syntax check passed for all', jsFiles.length, 'JS files');

// 2. Load curriculum & question bank
const ctx = { window: {}, document: { addEventListener: () => {} }, localStorage: { getItem: () => null, setItem: () => {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'accounting-engine.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum-data.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'question-bank-data.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'usaha-mandiri.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'perpustakaan-dosen.js'), 'utf8'), ctx);

const engine = ctx.window.S3RVOX_ENGINE;
const curriculum = ctx.window.S3RVOX_CURRICULUM;
const qBank = ctx.window.S3RVOX_QUESTION_BANK;
const um = ctx.window.S3RVOX_USAHA_MANDIRI;
const lib = ctx.window.S3RVOX_LIBRARY;

// 3. Curriculum array integrity & PDF alignment checks
assert.strictEqual(curriculum.length, 7, 'Must have 7 courses');
const allChapterIds = new Set();
let totalChapters = 0;
curriculum.forEach((c) => {
  c.chapters.forEach((ch) => {
    totalChapters++;
    assert(!allChapterIds.has(ch.id), 'Duplicate chapter id: ' + ch.id);
    allChapterIds.add(ch.id);
    ['terms', 'formulas', 'solutionSteps', 'commonMistakes'].forEach((f) => {
      assert(Array.isArray(ch[f]), `${ch.id}.${f} must be an array`);
    });
  });
});
assert.strictEqual(totalChapters, 35, 'Must have 35 chapters');

const curText = fs.readFileSync(path.join(root, 'curriculum-data.js'), 'utf8');
[
  'UD Nusantara', 'PT Sentosa', 'Toko Maju',
  'PT Andalas Jaya', 'CV Makmur', 'Toko Bahagia',
  'Cost of Goods Sold', 'Pendekatan HPP',
  '57.410.000', '4.040.000', '889.260.000', '1.104.010.000',
  '501.500.000', '650.500.000',
  'Freight-In', 'Freight-Out', 'Inventory Shrinkage', 'Moving Average', 'Post-Closing Trial Balance'
].forEach((needle) => {
  assert(curText.includes(needle), 'curriculum-data.js missing PDF term/figure: ' + needle);
});
console.log('[PASS] Curriculum PDF sync check (7 courses, 35 chapters, all PDF terms & figures present)');

// 4. PD Nusantara Niaga COA check in simulasi-kantor.js
const simText = fs.readFileSync(path.join(root, 'simulasi-kantor.js'), 'utf8');
[
  "code: '111', name: 'Kas di Bank'",
  "code: '112', name: 'Kas Kecil'",
  "code: '116', name: 'Persediaan Barang Dagang'",
  "code: '313', name: 'Ikhtisar Laba Rugi'",
  "code: '511', name: 'Beban Pokok Penjualan'"
].forEach((needle) => {
  assert(simText.includes(needle), 'simulasi-kantor.js missing official COA entry: ' + needle);
});
console.log('[PASS] PD Nusantara Niaga official COA matches lecturer PDF');

// 5. Question bank check (70 unique, valid chapterId, includes benar_salah)
assert.strictEqual(qBank.length, 70, 'Expected 70 verified questions');
const qIds = new Set();
let hasBS = false;
qBank.forEach((q) => {
  assert(!qIds.has(q.id), 'Duplicate question id: ' + q.id);
  qIds.add(q.id);
  assert(allChapterIds.has(q.chapterId), 'Invalid chapterId: ' + q.chapterId);
  if (q.type === 'benar_salah') hasBS = true;
});
assert(hasBS, 'Question bank must include benar_salah type');
console.log('[PASS] Question bank verified (70 unique questions, benar_salah included)');

// 6. USAHA MANDIRI — Exact test scenario from Bagian 10 (starting from Rp0!)
const testAccounts = um.defaultCOA('dagang', 'perpetual');
const emptyCycle = engine.computeFullCycle(testAccounts, [], { method: 'perpetual' });
assert.strictEqual(emptyCycle.totals.aset, 0, 'Empty business assets must be 0');
assert.strictEqual(emptyCycle.totals.modalAkhir, 0, 'Empty business equity must be 0');
assert.strictEqual(emptyCycle.totals.laba, 0, 'Empty business profit must be 0');

const testTxs = [
  { id: 't1', date: '2026-12-01', ref: 'BKM-01', desc: 'Setoran modal awal tunai', debit: '111', credit: '311', amount: 10000000 },
  { id: 't2', date: '2026-12-02', ref: 'BKK-01', desc: 'Beli perlengkapan tunai', debit: '116', credit: '111', amount: 500000 },
  { id: 't3', date: '2026-12-03', ref: 'BKK-02', desc: 'Beli barang dagang tunai', debit: '115', credit: '111', amount: 3000000 },
  {
    id: 't4', date: '2026-12-04', ref: 'FJ-01', desc: 'Jual barang tunai + HPP',
    lines: [
      { account: '111', debit: 2000000, credit: 0 },
      { account: '411', debit: 0, credit: 2000000 },
      { account: '511', debit: 1200000, credit: 0 },
      { account: '115', debit: 0, credit: 1200000 }
    ]
  },
  { id: 't5', date: '2026-12-05', ref: 'BKK-03', desc: 'Bayar listrik', debit: '612', credit: '111', amount: 200000 },
  { id: 't6', date: '2026-12-06', ref: 'BKK-04', desc: 'Bayar transportasi', debit: '613', credit: '111', amount: 100000 }
];

testTxs.forEach((tx) => {
  const v = engine.validateTransaction(tx, testAccounts);
  assert(v.valid, 'Valid test tx rejected: ' + v.reason);
});

// Reject unbalanced tx
const badTx = { lines: [{ account: '111', debit: 500000, credit: 0 }, { account: '311', debit: 0, credit: 400000 }] };
assert.strictEqual(engine.validateTransaction(badTx, testAccounts).valid, false, 'Unbalanced tx MUST be rejected');

const res = engine.computeFullCycle(testAccounts, testTxs, { method: 'perpetual' });
const t = res.totals;
assert.strictEqual(t.pendapatan, 2000000, 'Pendapatan penjualan must be 2.000.000');
assert.strictEqual(t.hpp, 1200000, 'HPP must be 1.200.000');
assert.strictEqual(t.labaKotor, 800000, 'Laba kotor must be 800.000');
assert.strictEqual(t.bebanOperasional, 300000, 'Total beban operasional must be 300.000');
assert.strictEqual(t.laba, 500000, 'Laba bersih must be 500.000');
assert.strictEqual(t.kas, 8200000, 'Kas akhir must be 8.200.000');
assert.strictEqual(t.perlengkapan, 500000, 'Perlengkapan must be 500.000');
assert.strictEqual(t.persediaan, 1800000, 'Persediaan must be 1.800.000');
assert.strictEqual(t.aset, 10500000, 'Total aset must be 10.500.000');
assert.strictEqual(t.modalAkhir, 10500000, 'Modal akhir must be 10.500.000');
assert.strictEqual(t.balanceSheetBalanced, true, 'Neraca must balance');
assert.strictEqual(t.journalBalanced, true, 'Jurnal must balance');
assert.strictEqual(t.tbBalanced, true, 'Neraca saldo must balance');
assert.strictEqual(t.postCloseBalanced, true, 'Post-closing TB must balance');
console.log('[PASS] Usaha Mandiri Bagian 10 test case EXACT MATCH (all 10 figures + balance checks!)');

// 7. Official library docs count
assert.strictEqual(lib.OFFICIAL_DOCS.length, 5, 'Must list 5 official lecturer PDFs');
console.log('[PASS] Perpustakaan Materi Dosen lists 5 verified official PDFs');

// 8. SW cache check
const swText = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
assert(swText.includes('s3rvox-ai-stie-v3.0.0'), 'sw.js must be v3.0.0');
assert(swText.includes('/usaha-mandiri.js'), 'sw.js must cache usaha-mandiri.js');
assert(swText.includes('/perpustakaan-dosen.js'), 'sw.js must cache perpustakaan-dosen.js');
console.log('[PASS] Service worker v3.0.0 cache list verified');

console.log('\n=== ALL V3.0 AUDIT & VERIFICATION TESTS PASSED ===');
