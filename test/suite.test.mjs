import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, PRODUCTS, NEEDS, PAIRINGS, recommend, limitsFor, coverage, totals, drift, estimate } from '../src/suite.mjs';

const IDS = ['ai-black-box', 'ai-sovereign-identity', 'git-revert-for-ai', 'ai-continuity-engine', 'ai-public-interest-auditor'];
const NEED_OF = { reconstruct: 'ai-black-box', authority: 'ai-sovereign-identity', personal: 'git-revert-for-ai', outage: 'ai-continuity-engine', oversight: 'ai-public-interest-auditor' };

test('the registry: five products in pipeline order, the stages named', () => {
  assert.deepEqual(STAGES, ['RECORD', 'IDENTITY', 'DATA RIGHTS', 'CONTINUITY', 'AUDIT']);
  assert.deepEqual(PRODUCTS.map((p) => p.id), IDS);
  PRODUCTS.forEach((p, i) => {
    assert.equal(p.stage, i);
    assert.ok(p.url.startsWith('https://sjgant80-hub.github.io/') && p.url.endsWith('/'));
    assert.ok(p.line.length > 20 && p.who.length >= 3 && p.status.length >= 2 && p.reds.length >= 4);
    assert.ok(p.probes.gate.length > 3 && p.probes.red.length > 3);
    assert.ok(p.walk.ran >= 1 && p.walk.ran <= p.walk.of);
    assert.equal(p.gate.killed, p.gate.total);
    for (const s of p.status) assert.ok(['pass', 'fail', 'wait', 'note'].includes(s.verdict));
  });
  assert.deepEqual(PRODUCTS.map((p) => [p.gate.killed, p.reds.length]), [[322, 4], [415, 5], [394, 5], [441, 4], [456, 4]]);
  assert.equal(new Set(PRODUCTS.flatMap((p) => p.reds.map((r) => r.id))).size, 22);
});

test('needs and pairings point only at products and needs that exist', () => {
  assert.equal(NEEDS.length, 5);
  for (const n of NEEDS) { assert.equal(NEED_OF[n.id], n.product); assert.ok(IDS.includes(n.product)); assert.ok(n.label.length > 20); }
  for (const p of PAIRINGS) { assert.ok(NEEDS.some((n) => n.id === p.when)); assert.ok(IDS.includes(p.add)); assert.ok(p.why.length > 20); }
});

test('totals are the sums over the registry', () => {
  assert.deepEqual(totals(), { products: 5, killed: 2028, total: 2028, reds: 22, failed: 1, waiting: 1 });
});

test('recommend: each worry names its own product alone', () => {
  for (const [need, id] of Object.entries(NEED_OF)) assert.deepEqual(recommend([need]).ids, [id], need);
});

test('recommend: several worries name several products in pipeline order, whatever order they are given', () => {
  assert.deepEqual(recommend(['oversight', 'outage', 'reconstruct']).ids, ['ai-black-box', 'ai-continuity-engine', 'ai-public-interest-auditor']);
  assert.deepEqual(recommend(['reconstruct', 'outage', 'oversight']).ids, ['ai-black-box', 'ai-continuity-engine', 'ai-public-interest-auditor']);
  assert.deepEqual(recommend(Object.keys(NEED_OF)).ids, IDS);
  assert.deepEqual(recommend(['personal', 'personal', 'personal']).ids, ['git-revert-for-ai']);
  assert.deepEqual(recommend(['personal', 'nope', 7, null, 'ai-black-box']).ids, ['git-revert-for-ai']);
  assert.deepEqual(recommend(['personal', 'nope']).needs, ['personal']);
});

test('recommend: nothing, or the wrong kind of thing, names nothing', () => {
  for (const bad of [[], undefined, null, 'reconstruct', 5, {}, { 0: 'reconstruct', length: 1 }]) {
    const r = recommend(bad);
    assert.deepEqual(r.ids, []); assert.deepEqual(r.needs, []); assert.deepEqual(r.suggested, []); assert.deepEqual(r.limits, []);
    assert.deepEqual(r.coverage, { covered: [], gaps: STAGES, count: 0, total: 5 });
  }
});

test('recommend: carries the limits of exactly the products named, and the stages they cover', () => {
  const r = recommend(['outage', 'oversight']);
  assert.equal(r.limits.length, 8);
  assert.deepEqual([...new Set(r.limits.map((l) => l.product))], ['ai-continuity-engine', 'ai-public-interest-auditor']);
  assert.deepEqual(r.coverage, { covered: ['CONTINUITY', 'AUDIT'], gaps: ['RECORD', 'IDENTITY', 'DATA RIGHTS'], count: 2, total: 5 });
  assert.equal(recommend(Object.keys(NEED_OF)).limits.length, 22);
});

test('recommend: pairings are advice, offered once, only for what was not already chosen', () => {
  const o = recommend(['oversight']).suggested;
  assert.equal(o.length, 1); assert.equal(o[0].id, 'ai-black-box'); assert.equal(o[0].for, 'oversight'); assert.ok(o[0].because.length > 20);
  assert.deepEqual(recommend(['oversight', 'reconstruct']).suggested, []);
  assert.equal(recommend(['oversight', 'authority', 'personal']).suggested.length, 1, 'three worries that all want a record suggest it once');
  assert.equal(recommend(['oversight', 'authority', 'personal']).suggested[0].for, 'oversight');
  assert.equal(recommend(['authority']).suggested[0].id, 'ai-black-box');
  assert.equal(recommend(['personal']).suggested[0].id, 'ai-black-box');
  const out = recommend(['outage']).suggested;
  assert.deepEqual(out.map((s) => [s.id, s.for]), [['ai-sovereign-identity', 'outage']]);
  assert.deepEqual(recommend(['outage', 'authority']).suggested.map((s) => s.id), ['ai-black-box']);
  assert.deepEqual(recommend(['reconstruct']).suggested, []);
});

test('limitsFor: every limit of the named products, in registry order, none dropped', () => {
  assert.equal(limitsFor(IDS).length, 22);
  assert.deepEqual(limitsFor(['git-revert-for-ai', 'ai-black-box']).map((l) => l.id), [...PRODUCTS[0].reds, ...PRODUCTS[2].reds].map((r) => r.id));
  const one = limitsFor(['ai-black-box'])[0];
  assert.deepEqual(Object.keys(one), ['product', 'id', 'text']); assert.equal(one.product, 'ai-black-box'); assert.equal(one.id, 'bb-b5'); assert.ok(one.text.includes('B5'));
  for (const bad of [[], undefined, null, 'ai-black-box', 3, {}, ['nope'], [1, null, {}]]) assert.deepEqual(limitsFor(bad), []);
  assert.equal(limitsFor(['ai-black-box', 7, 'ai-black-box']).length, 4);
});

test('coverage: stages covered and left open', () => {
  assert.deepEqual(coverage([]), { covered: [], gaps: STAGES, count: 0, total: 5 });
  assert.deepEqual(coverage(IDS), { covered: STAGES, gaps: [], count: 5, total: 5 });
  assert.deepEqual(coverage(['ai-continuity-engine', 'ai-black-box']), { covered: ['RECORD', 'CONTINUITY'], gaps: ['IDENTITY', 'DATA RIGHTS', 'AUDIT'], count: 2, total: 5 });
  assert.deepEqual(coverage(['ai-black-box', 'ai-black-box', 3, 'nope']).covered, ['RECORD']);
  for (const bad of [undefined, null, 'ai-black-box', 4, {}]) assert.equal(coverage(bad).count, 0);
});

test('drift: the live page must still carry the gate figure and the red this page quotes', () => {
  for (const p of PRODUCTS) {
    const both = `x ${p.probes.gate} y ${p.probes.red} z`;
    assert.deepEqual(drift(p.id, both), { id: p.id, ok: true, missing: [] });
    assert.deepEqual(drift(p.id, `only ${p.probes.gate}`), { id: p.id, ok: false, missing: ['red'] });
    assert.deepEqual(drift(p.id, `only ${p.probes.red}`), { id: p.id, ok: false, missing: ['gate'] });
    assert.deepEqual(drift(p.id, 'neither'), { id: p.id, ok: false, missing: ['gate', 'red'] });
    for (const bad of [undefined, null, 5, {}, [both]]) assert.deepEqual(drift(p.id, bad), { id: p.id, ok: false, missing: ['gate', 'red'] });
  }
  for (const id of ['nope', undefined, null, 7, {}, '__proto__', 'constructor']) assert.equal(drift(id, 'ai-black-box'), null);
});

test('estimate: the buyer’s own numbers, whole pounds, cut rounded down, net may be negative', () => {
  assert.deepEqual(estimate({ incidents: 12, hours: 40, hourly: 60, cutPct: 50, runCost: 5000 }), { ok: true, now: 28800, saving: 14400, runCost: 5000, net: 9400, negative: false });
  assert.deepEqual(estimate({ incidents: 1, hours: 1, hourly: 101, cutPct: 50, runCost: 0 }), { ok: true, now: 101, saving: 50, runCost: 0, net: 50, negative: false });
  const neg = estimate({ incidents: 2, hours: 10, hourly: 50, cutPct: 40, runCost: 1000 });
  assert.deepEqual(neg, { ok: true, now: 1000, saving: 400, runCost: 1000, net: -600, negative: true });
  const zero = estimate({ incidents: 2, hours: 10, hourly: 50, cutPct: 100, runCost: 1000 });
  assert.equal(zero.net, 0); assert.equal(zero.negative, false);
  assert.equal(estimate({ incidents: 0, hours: 0, hourly: 0, cutPct: 0, runCost: 0 }).ok, true);
  assert.equal(estimate({ incidents: 1, hours: 1, hourly: 1, cutPct: 100, runCost: 0 }).saving, 1);
  assert.equal(estimate({ incidents: 1, hours: 1, hourly: 1, cutPct: 0, runCost: 0 }).saving, 0);
});

test('estimate: refuses what is not whole numbers in range, and says why', () => {
  const good = { incidents: 3, hours: 3, hourly: 3, cutPct: 10, runCost: 3 };
  assert.equal(estimate(good).ok, true);
  for (const k of ['incidents', 'hours', 'hourly', 'runCost', 'cutPct'])
    for (const bad of [-1, 1.5, '3', null, undefined, NaN, Infinity, {}, [], true]) {
      const r = estimate({ ...good, [k]: bad });
      assert.equal(r.ok, false, `${k}=${String(bad)}`); assert.ok(r.why.length > 10);
    }
  assert.equal(estimate({ ...good, cutPct: 101 }).ok, false);
  assert.equal(estimate({ ...good, cutPct: 100 }).ok, true);
  assert.equal(estimate({ ...good, incidents: 1e12, hours: 1, hourly: 1 }).ok, true, 'the edge of the allowed range');
  for (const k of ['incidents', 'hours', 'hourly', 'runCost']) assert.equal(estimate({ ...good, [k]: 1e12 + 1 }).ok, false, `${k} past the range`);
  const big = estimate({ incidents: 1e12, hours: 1e12, hourly: 1e12, cutPct: 1, runCost: 0 });
  assert.equal(big.ok, false); assert.ok(big.why.includes('too large'));
  for (const bad of [undefined, null, 5, 'x', [], () => 1, true]) assert.equal(estimate(bad).ok, false);
});
