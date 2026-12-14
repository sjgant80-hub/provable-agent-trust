import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAIMS, verdicts, receipts } from '../src/claims.mjs';
import { makeRun } from '../src/run.mjs';
import { PRODUCTS } from '../src/suite.mjs';

const run = makeRun(20261214, 3000);
const clone = () => JSON.parse(JSON.stringify(run));
const ruling = (r, id) => verdicts(r).find((v) => v.id === id);

test('five claims, each with its bar written down', () => {
  assert.deepEqual(CLAIMS.map((c) => c.id), ['S1', 'S2', 'S3', 'S4', 'S5']);
  for (const c of CLAIMS) assert.ok(c.name.length > 5 && c.bar.length > 40);
});

test('on the real run every claim passes, with a result that says how many', () => {
  const v = verdicts(run);
  assert.deepEqual(v.map((x) => x.pass), [true, true, true, true, true]);
  assert.equal(v[0].result, '5 of 5 products whole, in 5 stages');
  assert.equal(v[1].result, '31 of 31 combinations name exactly the right products');
  assert.equal(v[2].result, '31 of 31 combinations carry every limit; the full suite carries 22 of 22');
  assert.equal(v[3].result, '31 of 31 combinations account for all five stages; ticking nothing leaves 5 open');
  assert.equal(v[4].result, '0 throws in 18000 hostile calls');
});

test('a run that is not whole leaves every claim PENDING, never passed and never failed', () => {
  for (const bad of [null, undefined, 5, 'x', [], {}, { subsets: [], products: [] }, { subsets: [{}], products: 3 }]) assert.deepEqual(verdicts(bad).map((x) => x.pass), [null, null, null, null, null]);
  assert.deepEqual(receipts(null), []); assert.deepEqual(receipts({}), []);
});

test('S1 fails when any product is wrong: stage, address, gate, limits, claims, or the stage count', () => {
  const cases = [
    (r) => { r.products[2].stage = 0; }, (r) => { r.products[0].url = 'http://sjgant80-hub.github.io/ai-black-box/'; },
    (r) => { r.products[0].url = 'https://example.com/ai-black-box/'; }, (r) => { r.products[1].killed = 400; }, (r) => { r.products[1].killed = 0; r.products[1].total = 0; },
    (r) => { r.products[3].reds = 0; }, (r) => { r.products[4].hasStatus = 0; }, (r) => { r.products.pop(); }, (r) => { r.stages = 4; },
    (r) => { r.products[0].killed = 1.5; r.products[0].total = 1.5; }, (r) => { r.products[0].url = 'https://sjgant80-hub.github.io/AI/'; },
  ];
  for (const [i, f] of cases.entries()) { const r = clone(); f(r); assert.equal(ruling(r, 'S1').pass, false, `case ${i}`); }
});

test('S2 fails when a combination names a wrong, missing or extra product, or one combination is missing', () => {
  for (const f of [(r) => { r.subsets[0].ids = []; }, (r) => { r.subsets[0].ids = ['ai-black-box', 'git-revert-for-ai']; }, (r) => { r.subsets[30].ids = [...r.subsets[30].ids].reverse(); }, (r) => { r.subsets.pop(); }, (r) => { r.subsets.push(r.subsets[0]); }]) {
    const r = clone(); f(r); assert.equal(ruling(r, 'S2').pass, false);
  }
});

test('S3 fails when a limit is dropped, or the full suite does not carry all of them', () => {
  for (const f of [(r) => { r.subsets[4].limits -= 1; }, (r) => { r.subsets[4].limits += 1; }, (r) => { r.allLimits = 21; }, (r) => { r.totals.reds = 21; }, (r) => { r.subsets.pop(); }]) {
    const r = clone(); f(r); assert.equal(ruling(r, 'S3').pass, false);
  }
});

test('S4 fails when the stages do not add up, or ticking nothing names a product or leaves no gap', () => {
  for (const f of [(r) => { r.subsets[0].gaps = 3; }, (r) => { r.subsets[0].covered = 2; }, (r) => { r.empty.ids = 1; }, (r) => { r.empty.gaps = 4; }, (r) => { r.subsets.pop(); }, (r) => { r.subsets[7].gaps += 1; r.subsets[7].covered -= 1; }]) {
    const r = clone(); f(r); assert.equal(ruling(r, 'S4').pass, false);
  }
});

test('S5 fails on a single throw, on a short run of calls, or on too little garbage', () => {
  const real = makeRun(20261214, 3000);
  assert.equal(ruling(real, 'S5').pass, true);
  for (const f of [(r) => { r.fuzzResult.throws = 1; }, (r) => { r.fuzzResult.calls = 17999; }, (r) => { r.fuzzResult.calls = null; }]) { const r = JSON.parse(JSON.stringify(real)); f(r); assert.equal(ruling(r, 'S5').pass, false); }
  const small = makeRun(20261214, 500);
  assert.equal(ruling(small, 'S5').pass, false, 'a run with only 500 rounds of garbage is too small to rule on');
  assert.equal(ruling(small, 'S5').result, '0 throws in 3000 hostile calls');
});

test('the receipts: three numbers, each with where it can be checked', () => {
  const r = receipts(run);
  assert.deepEqual(r.map((x) => x.n), ['5 of 5', '2028/2028', '22']);
  for (const x of r) { assert.ok(x.label.length > 20); assert.ok(x.src.startsWith('#')); assert.ok(x.srcLabel.length > 10); }
  assert.equal(r.length, PRODUCTS.length - 2);
});

test('S1 passes at the smallest whole product: one claim, one limit', () => {
  const r = JSON.parse(JSON.stringify(run));
  r.products.forEach((p) => { p.reds = 1; p.hasStatus = 1; });
  assert.equal(ruling(r, 'S1').pass, true);
  r.products[2].reds = 0; assert.equal(ruling(r, 'S1').pass, false);
  r.products[2].reds = 1; r.products[2].hasStatus = 0; assert.equal(ruling(r, 'S1').pass, false);
});
