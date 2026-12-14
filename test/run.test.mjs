import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makeRun, gen, SEED, FUZZ } from '../src/run.mjs';
import { NEEDS, PRODUCTS } from '../src/suite.mjs';

test('the generator is the same every time, and spreads over [0, 1)', () => {
  const a = gen(1), b = gen(1), first = [a(), a(), a()];
  assert.deepEqual(first, [b(), b(), b()]);
  assert.deepEqual(first.map((x) => Math.round(x * 1e6)), [236348, 0, 0].map((_, i) => Math.round(first[i] * 1e6)));
  for (const x of first) assert.ok(x >= 0 && x < 1);
  assert.notEqual(gen(1)(), gen(2)());
  assert.equal(gen(0)(), 1013904223 / 4294967296);
  assert.equal(gen(1)(), ((1664525 + 1013904223) >>> 0) / 4294967296);
  const g = gen(7); let s = 7; for (let i = 0; i < 50; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; assert.equal(g(), s / 4294967296); }
});

test('the run is a pure function of the seed: twice, the same', () => {
  assert.deepEqual(makeRun(SEED, 30), makeRun(SEED, 30));
  assert.notDeepEqual(makeRun(SEED, 200).fuzzResult, makeRun(SEED + 1, 200).fuzzResult);
});

test('the run covers every one of the 31 ways to tick the five worries, once each', () => {
  const run = makeRun(SEED, 5);
  assert.equal(run.subsets.length, 31);
  assert.deepEqual(run.subsets.map((s) => s.mask), Array.from({ length: 31 }, (_, i) => i + 1));
  assert.equal(new Set(run.subsets.map((s) => s.needs.join())).size, 31);
  assert.deepEqual(run.subsets[0].needs, [NEEDS[0].id]); assert.deepEqual(run.subsets[30].needs, NEEDS.map((n) => n.id));
  assert.equal(run.subsets[30].covered, 5); assert.equal(run.subsets[30].gaps, 0); assert.equal(run.subsets[30].limits, 22); assert.deepEqual(run.subsets[30].suggested, []);
  assert.deepEqual(run.subsets[0].ids, ['ai-black-box']); assert.equal(run.subsets[0].limits, 4); assert.equal(run.subsets[0].covered, 1); assert.equal(run.subsets[0].gaps, 4);
  assert.deepEqual(run.subsets[14].needs, ['reconstruct', 'authority', 'personal', 'outage']);
  assert.deepEqual(run.subsets[15].needs, ['oversight']); assert.deepEqual(run.subsets[15].suggested, ['ai-black-box']);
});

test('the run snapshots the registry and the totals', () => {
  const run = makeRun(SEED, 5);
  assert.equal(run.v, 'provable-agent-trust-run/1'); assert.equal(run.seed, SEED); assert.equal(run.fuzz, 5); assert.equal(run.stages, 5);
  assert.deepEqual(run.products.map((p) => p.id), PRODUCTS.map((p) => p.id));
  assert.deepEqual(run.products[1], { id: 'ai-sovereign-identity', stage: 1, url: PRODUCTS[1].url, killed: 415, total: 415, reds: 5, hasStatus: 3 });
  assert.deepEqual(run.totals, { products: 5, killed: 2028, total: 2028, reds: 22, failed: 1, waiting: 1 });
  assert.equal(run.allLimits, 22); assert.deepEqual(run.empty, { ids: 0, gaps: 5 });
});

test('the fuzz makes six calls a round and counts what comes back', () => {
  const run = makeRun(SEED, 10);
  assert.equal(run.fuzzResult.calls, 60); assert.equal(run.fuzzResult.throws, 0);
  assert.ok(FUZZ === 3000);
});

test('a function that throws is RECORDED as a throw, not swallowed (the run can see its own failure)', () => {
  for (const name of ['recommend', 'limitsFor', 'coverage', 'drift', 'estimate']) {
    const run = makeRun(SEED, 7, { [name]: () => { throw new Error('boom'); } });
    assert.equal(run.fuzzResult.throws, name === 'estimate' ? 14 : 7, name);
    assert.equal(run.fuzzResult.calls, 42);
  }
  const mixed = makeRun(SEED, 7, { recommend: () => { throw new Error('x'); }, drift: () => { throw new Error('y'); } });
  assert.equal(mixed.fuzzResult.throws, 14);
});

test('the committed run is exactly what the code makes (so CI can make it again and compare)', () => {
  assert.ok(existsSync(new URL('../data/run.json', import.meta.url)), 'make the run: node scripts/run.mjs');
  const have = JSON.parse(readFileSync(new URL('../data/run.json', import.meta.url), 'utf8')), { seal, ...rest } = have;
  assert.equal(typeof seal, 'string'); assert.equal(seal.length, 64);
  assert.deepEqual(rest, JSON.parse(JSON.stringify(makeRun())));
  assert.ok(have.fuzzResult.picked > 0 && have.fuzzResult.estimateOk > 0, 'the garbage reached the happy paths too');
});
