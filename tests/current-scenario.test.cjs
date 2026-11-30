const {test} = require('node:test');
const assert = require('node:assert/strict');
const {analyze} = require('../current-scenario.js');
const dates = (month, count) => Array.from({length: count}, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
const records = dates('2026-10', 31).concat(dates('2026-11', 19));
const sales = records.map(record_date => ({record_date, sales: record_date.startsWith('2026-11') ? 180 : 100, orders: record_date.startsWith('2026-11') ? 4 : 2}));
const leads = records.map(record_date => ({record_date, meta_spend: 10, leads: 5, source: 'meta_messaging_conversation_started_7d', is_partial: false}));
const input = {month: '2026-11', now: new Date('2026-11-19T12:00:00Z'), sales, leads};
test('Compares equal completed days and identifies ticket dilution', () => {
  const s = analyze(input);
  assert.equal(s.end, 18); assert.equal(s.current.sales, 3240); assert.equal(s.base.sales, 1800);
  assert.equal(s.comparable, true); assert.ok(s.attention.includes('ticket médio caiu'));
});
test('Missing dates block claims while zero remains a confirmed day', () => {
  const missing = analyze({...input, sales: sales.filter(r => r.record_date !== '2026-11-04')});
  assert.equal(missing.comparable, false);
  const zero = analyze({...input, sales: sales.map(r => r.record_date === '2026-11-04' ? {...r, sales: 0, orders: 0} : r)});
  assert.equal(zero.comparable, true);
});
test('Selects only published analysis within the selected month and cutoff', () => {
  const insights = [
    {period_start: '2026-08-01', period_end: '2026-08-31', title: 'Old'},
    {period_start: '2026-11-01', period_end: '2026-11-19', title: 'Future'},
    {period_start: '2026-11-01', period_end: '2026-11-18', title: 'Draft', published: false},
    {period_start: '2026-11-09', period_end: '2026-11-15', title: 'Current'}
  ];
  assert.equal(analyze({...input, insights}).editorial.title, 'Current');
});
test('Partial Meta rows and an empty future month do not certify coverage', () => {
  assert.equal(analyze({...input, leads: leads.map(r => ({...r, is_partial: true}))}).end, 0);
  assert.equal(analyze({...input, month: '2026-12'}).end, 0);
});
