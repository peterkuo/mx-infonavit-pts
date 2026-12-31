import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v002');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="es-MX"[^>]*\bdata-region="MX"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msEligibleVal"/);
  assert.match(html, /id="msMaxTermVal"/);
  assert.match(html, /id="msSubcuentaVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual es-MX + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const esKeys = Object.keys(messages['es-MX']).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, esKeys);
  assert.deepStrictEqual(zhKeys, esKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages['es-MX'][field], `Missing es-MX.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages['es-MX'][k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 1,080 pts cliff, 3-bimestre floor, 70M/75F cap, and 5% Subcuenta', () => {
  const c1 = calc.computeMxInfonavitPts({ ...BASE_DEFAULTS, totalPoints: '1080', continuousBimestres: '6' }, { evaluationDate: '2026-06-01' });
  assert.equal(c1.ok, true);
  assert.equal(c1.eligible, true);
  assert.equal(c1.pointsShortfall, 0);

  const c2 = calc.computeMxInfonavitPts({ ...BASE_DEFAULTS, totalPoints: '1079', continuousBimestres: '6' }, { evaluationDate: '2026-06-01' });
  assert.equal(c2.ok, true);
  assert.equal(c2.eligible, false);
  assert.equal(c2.pointsShortfall, 1);

  const c3 = calc.computeMxInfonavitPts({ ...BASE_DEFAULTS, age: '45', gender: 'M' }, { evaluationDate: '2026-06-01' });
  assert.equal(c3.ok, true);
  assert.equal(c3.ageCap, 70);
  assert.equal(c3.maxTermYears, 25);

  const c4 = calc.computeMxInfonavitPts({ ...BASE_DEFAULTS, age: '45', gender: 'F' }, { evaluationDate: '2026-06-01' });
  assert.equal(c4.ok, true);
  assert.equal(c4.ageCap, 75);
  assert.equal(c4.maxTermYears, 30);

  const c5 = calc.computeMxInfonavitPts({ ...BASE_DEFAULTS, monthlySbcMxn: '20000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(c5.ok, true);
  assert.equal(c5.monthlySubcuentaMxn, 100000);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeMxInfonavitPts AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeMxInfonavitPts(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, out-of-range integers, grouped/3-decimal MXN, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, totalPoints: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, totalPoints: '1501' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, totalPoints: '1,080' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, totalPoints: '1080.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, continuousBimestres: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, continuousBimestres: '301' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, age: '17' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, age: '70' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, gender: 'X' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, gender: 'male' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlySbcMxn: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlySbcMxn: '-100.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlySbcMxn: '5000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlySbcMxn: '20,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlySbcMxn: '20000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeMxInfonavitPts(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('mx-infonavit-pts', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/mx-infonavit-pts/');
  assert.equal(shell.getCleanShareUrl('mx-infonavit-pts', { protocol: 'https:', origin: 'https://example.test', pathname: '/mx-infonavit-pts/' }), 'https://example.test/mx-infonavit-pts/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, gender: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeMxInfonavitPts(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
