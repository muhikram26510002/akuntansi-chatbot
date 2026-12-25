const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const { execFileSync } = require('child_process');

const jsFiles = [
  'api/chat.js',
  'netlify/functions/chat.js',
  'accounting-engine.js',
  'curriculum-data.js',
  'question-bank-data.js',
  'guru-ai.js',
  'learning-center.js',
  'script.js',
  'simulasi-kantor.js',
  'v2-modules.js',
  'sw.js'
];

// 1. Syntax check all JS files
jsFiles.forEach((f) => {
  execFileSync('node', ['--check', f]);
});
console.log(`[PASS] Syntax check (${jsFiles.length} JS files)`);

// 2. Curriculum integrity
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync('curriculum-data.js', 'utf8'), ctx);
const catalog = ctx.window.S3RVOX_CURRICULUM;
assert.strictEqual(catalog.length, 7, 'Must have 7 courses');
const chapterIds = new Set();
catalog.forEach((c) => {
  c.chapters.forEach((ch) => {
    assert(!chapterIds.has(ch.id), `Duplicate chapter ID: ${ch.id}`);
    chapterIds.add(ch.id);
    assert(ch.title && ch.theory && ch.exercise && ch.answerKey && ch.explanation, `Missing field in ${ch.id}`);
  });
});
assert.strictEqual(chapterIds.size, 35, 'Must have 35 chapters');
console.log('[PASS] Curriculum integrity (7 courses, 35 unique complete chapters)');

// 3. Question bank integrity
vm.runInNewContext(fs.readFileSync('question-bank-data.js', 'utf8'), ctx);
const bank = ctx.window.S3RVOX_QUESTION_BANK;
assert(Array.isArray(bank) && bank.length >= 45, 'Question bank must be populated');
const qIds = new Set();
const qTexts = new Set();
bank.forEach((q) => {
  assert(!qIds.has(q.id), `Duplicate question ID: ${q.id}`);
  qIds.add(q.id);
  assert(!qTexts.has(q.q.trim().toLowerCase()), `Duplicate question text: ${q.id}`);
  qTexts.add(q.q.trim().toLowerCase());
  assert(chapterIds.has(q.chapterId), `Orphan chapterId ${q.chapterId} in ${q.id}`);
  assert(Array.isArray(q.options) && (q.type === "benar_salah" ? q.options.length === 2 : q.options.length === 4), `Invalid options count in ${q.id}`);
  assert(q.answer >= 0 && q.answer < q.options.length, `Invalid answer index in ${q.id}`);
  assert(q.explain && q.explain.length > 10, `Missing explain in ${q.id}`);
});
console.log(`[PASS] Question bank integrity (${bank.length} verified, non-duplicate, linked questions)`);

// 4. Deterministic Accounting Engine tests
const engine = require('../accounting-engine.js');

// 4a. PD Nusantara Niaga HPP Periodik
const hppRes = engine.calcHPPPeriodik({
  persAwal: 95000000,
  pembelian: 75400000,
  ongkirBeli: 1250000,
  returBeli: 3000000,
  potBeli: 1260000,
  persAkhir: 108500000
});
assert.strictEqual(hppRes.pembelianBersih, 72390000);
assert.strictEqual(hppRes.btud, 167390000);
assert.strictEqual(hppRes.hpp, 58890000);

// 4b. Straight-line depreciation
const depRes = engine.calcStraightLineDep(180000000, 30000000, 5);
assert.strictEqual(depRes.perTahun, 30000000);
assert.strictEqual(depRes.perBulan, 2500000);

// 4c. Bank reconciliation
const recRes = engine.calcBankRecon({
  saldoBuku: 15000000, bunga: 200000, admin: 25000,
  saldoBank: 15175000, depositInTransit: 0, outstandingCheck: 0
});
assert.strictEqual(recRes.balanced, true);
assert.strictEqual(recRes.bukuAdj, 15175000);

// 4d. Full cycle double-entry balance check (Perpetual)
const testAccounts = [
  { code: '112', name: 'Bank', type: 'aset' },
  { code: '113', name: 'Piutang', type: 'aset' },
  { code: '114', name: 'Persediaan', type: 'aset' },
  { code: '211', name: 'Utang', type: 'utang' },
  { code: '311', name: 'Modal', type: 'modal' },
  { code: '411', name: 'Penjualan', type: 'pendapatan' },
  { code: '412', name: 'Retur Penjualan', type: 'contra_pendapatan' },
  { code: '511', name: 'HPP', type: 'hpp' },
  { code: '513', name: 'Beban Ongkir', type: 'beban' }
];
const testTx = [
  { date: '2026-12-01', ref: 'BKM-1', desc: 'Modal', debit: '112', credit: '311', amount: 150000000 },
  { date: '2026-12-02', ref: 'INV-1', desc: 'Beli', debit: '114', credit: '211', amount: 46250000 },
  { date: '2026-12-04', ref: 'FJ-1', desc: 'Jual', debit: '113', credit: '411', amount: 64000000 },
  { date: '2026-12-04', ref: 'FJ-1B', desc: 'HPP', debit: '511', credit: '114', amount: 38400000 },
  { date: '2026-12-04', ref: 'BKK-1', desc: 'Ongkir jual', debit: '513', credit: '112', amount: 950000 },
  { date: '2026-12-08', ref: 'NK-1', desc: 'Retur jual', debit: '412', credit: '113', amount: 4000000 },
  { date: '2026-12-08', ref: 'NK-1B', desc: 'Retur HPP', debit: '114', credit: '511', amount: 2400000 }
];
const cycle = engine.computeFullCycle(testAccounts, testTx, { method: 'perpetual' });
assert.strictEqual(cycle.totals.journalBalanced, true);
assert.strictEqual(cycle.totals.tbBalanced, true);
assert.strictEqual(cycle.totals.balanceSheetBalanced, true);
assert.strictEqual(cycle.totals.postCloseBalanced, true);
assert.strictEqual(cycle.totals.pendapatan, 60000000);
assert.strictEqual(cycle.totals.hpp, 36000000);
assert.strictEqual(cycle.totals.laba, 23050000);
console.log('[PASS] Deterministic accounting engine (HPP, Penyusutan, Rekonsiliasi, Full Cycle Perpetual)');

// 5. PWA & API security checks
const sw = fs.readFileSync('sw.js', 'utf8');
['/accounting-engine.js', '/curriculum-data.js', '/question-bank-data.js', '/v2-modules.js', '/simulasi-kantor.js', '/learning-center.js', '/guru-ai.js', '/script.js'].forEach((a) => {
  assert(sw.includes(a), `sw.js missing ${a}`);
});
assert(sw.includes("'/api/'"), 'sw.js must bypass /api/');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
assert(manifest.name.includes('S3RVOX AI STIE'));
console.log('[PASS] PWA caching & manifest checks');

// 6. API handler security checks
const handler = require('../api/chat.js');
function mockRes() {
  return {
    statusCode: 200,
    setHeader() {},
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; }
  };
}
(async () => {
  let res = mockRes();
  await handler({ method: 'GET', headers: {}, socket: {} }, res);
  assert.strictEqual(res.statusCode, 405);
  process.env.GEMINI_API_KEY = 'dummy';
  process.env.GEMINI_MODEL = 'gemini-2.5-flash';
  res = mockRes();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': '8.8.8.8' }, body: '{invalid' }, res);
  assert.strictEqual(res.statusCode, 400);
  res = mockRes();
  await handler({ method: 'POST', headers: { 'x-forwarded-for': '8.8.8.8' }, body: { message: ' ' } }, res);
  assert.strictEqual(res.statusCode, 400);
  console.log('[PASS] API handler validation & security checks');
  console.log('\n=== ALL S3RVOX AI STIE V2.0 AUTOMATED TESTS PASSED ===');
})().catch((e) => { console.error(e); process.exit(1); });
