// Run: node scripts/test-estimate-core.js  (checks the savings math, honesty rules and link format)
const E = require('../js/estimate-core.js');
const assert = require('assert');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' != ' + b);

t('homepage parity: 5 x 8h x $35 x 40% = $28,000 and 800 h', () => {
  const r = E.estimate({ rows: [{ people: 5, hours: 8, rate: 35, lo: 40, hi: 40 }] });
  close(r.low.savings, 28000); close(r.high.savings, 28000); close(r.mid.savings, 28000); close(r.mid.hours, 800);
});
t('range from visitor inputs, mid is midpoint', () => {
  const r = E.estimate({ rows: [{ people: 2, hours: 10, rate: 50, lo: 20, hi: 60 }] }); // 2*10*50=1000h, $50000
  close(r.low.savings, 10000); close(r.high.savings, 30000); close(r.mid.savings, 20000); close(r.low.hours, 200); close(r.high.hours, 600);
});
t('low above high is swapped', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 10, rate: 10, lo: 80, hi: 20 }] });
  assert.ok(r.low.savings <= r.high.savings); close(r.low.savings, 1000); close(r.high.savings, 4000);
});
t('multiple rows sum; errors add to savings, not hours', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 10, rate: 10, lo: 50, hi: 50 }, { people: 2, hours: 5, rate: 20, lo: 10, hi: 30 }],
    errors: { count: 10, cost: 100, lo: 25, hi: 50 } });
  // row1: 500h $5000 -> 2500/250h; row2: 500h $10000 -> 1000..3000, 50..150h; errors 12000/yr -> 3000..6000
  close(r.low.savings, 2500 + 1000 + 3000); close(r.high.savings, 2500 + 3000 + 6000);
  close(r.low.hours, 300); close(r.high.hours, 400); close(r.errorsYear, 12000);
});
t('no costs typed: no net or break-even', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 1, rate: 1, lo: 1, hi: 1 }] });
  assert.strictEqual(r.hasCosts, false); assert.strictEqual(r.mid.breakEvenMonths, undefined);
});
t('zero build cost with positive net: break-even 0 months', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 10, rate: 24, lo: 50, hi: 50 }], build: 0, monthly: 0 }); // 12000/yr
  assert.strictEqual(r.hasCosts, true); close(r.mid.breakEvenMonths, 0); close(r.mid.firstYearNet, 6000);
});
t('break-even math', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 10, rate: 24, lo: 100, hi: 100 }], build: 5000, monthly: 500 }); // 12000/yr = 1000/mo
  close(r.mid.monthlyNet, 500); close(r.mid.breakEvenMonths, 10); close(r.mid.firstYearNet, 12000 - 5000 - 6000);
});
t('running cost >= savings: never pays back', () => {
  const r = E.estimate({ rows: [{ people: 1, hours: 10, rate: 24, lo: 50, hi: 50 }], build: 1000, monthly: 500 }); // 500/mo savings
  assert.strictEqual(r.mid.breakEvenMonths, null); assert.ok(r.mid.firstYearNet < 0);
});
t('empty rows and garbage are safe', () => {
  const r = E.estimate({ rows: [{}, { people: 'abc', hours: -5, rate: 1e12, lo: 'x', hi: 500 }] });
  assert.ok(isFinite(r.low.savings) && isFinite(r.high.savings));
  assert.strictEqual(r.state.rows[1].rate, 1000); assert.strictEqual(r.state.rows[1].hi, 100); assert.strictEqual(r.state.rows[1].hours, 0);
  close(E.estimate({}).mid.savings, 0);
});
t('row cap and label cleaning', () => {
  const rows = Array.from({ length: 20 }, () => ({ label: '<script>alert(1)</script>' + 'x'.repeat(100), people: 1, hours: 1, rate: 1, lo: 1, hi: 1 }));
  const s = E.normalise({ rows });
  assert.strictEqual(s.rows.length, 8); assert.ok(!/[<>]/.test(s.rows[0].label)); assert.ok(s.rows[0].label.length <= 40);
});
t('encode/decode round trip incl. decimals and labels', () => {
  const st = { weeks: 48, rows: [{ label: 'Invoice entry & checks', people: 2, hours: 7.5, rate: 35.5, lo: 20, hi: 45 }, { label: '', people: 1, hours: 3, rate: 60, lo: 10, hi: 10 }],
    errors: { count: 12, cost: 85, lo: 30, hi: 60 }, build: 4000, monthly: 150 };
  const s2 = E.decode('#' + E.encode(st, true));
  assert.deepStrictEqual(s2, E.normalise(st));
  close(E.estimate(s2).mid.savings, E.estimate(st).mid.savings);
});
t('contact link omits labels; build/monthly null preserved', () => {
  const enc = E.encode({ rows: [{ label: 'secret', people: 1, hours: 1, rate: 1, lo: 1, hi: 2 }] }, false);
  assert.ok(!/secret|l=/.test(enc)); const d = E.decode(enc); assert.strictEqual(d.build, null); assert.strictEqual(d.monthly, null);
});
t('decode rejects wrong version / missing rows / hostile values', () => {
  assert.strictEqual(E.decode('f=2&t=1-1-1-1-1'), null); assert.strictEqual(E.decode('f=1'), null); assert.strictEqual(E.decode(''), null);
  const d = E.decode('f=1&t=99999-999-1e9-500--5&b=-100&w=0&l=%E0%A4%A');
  assert.strictEqual(d.rows[0].people, 1000); assert.strictEqual(d.rows[0].hours, 60); assert.strictEqual(d.rows[0].rate, 1000);
  assert.strictEqual(d.build, 0); assert.strictEqual(d.weeks, 1); assert.strictEqual(d.rows[0].label, '');
});
t('homepage hand-off link decodes to the same $28,000', () => {
  close(E.estimate(E.decode('f=1&t=5-8-35-40-40')).mid.savings, 28000);
});
console.log(n + ' tests passed');
