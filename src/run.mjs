// run.mjs — the suite's own sealed run: the five-product registry and the recommender, driven over every one of the
// 31 ways a buyer can tick the five worries, then over thousands of garbage inputs. A pure function of the code and of
// the seed (no model, no network, no clock), so CI and the page can make it again and compare it byte for byte.
import { PRODUCTS, NEEDS, STAGES, recommend, limitsFor, coverage, totals, drift, estimate } from './suite.mjs';

export const SEED = 20261214;
export const FUZZ = 3000;

// a small seeded generator (32-bit linear congruential): the same garbage every time
export const gen = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

const WEIRD = [undefined, null, NaN, Infinity, -1, 0, 1.5, 1e308, '', 'x', '__proto__', 'constructor', [], {}, [[]], { id: 'ai-black-box' }, () => 1, Symbol('s'), 10n, true];
const pick = (r, a) => a[Math.floor(r() * a.length)];

// hands: stand-ins for the functions under test, so a test can make one throw and see the run record it
export function makeRun(seed = SEED, fuzz = FUZZ, hands = {}) {
  const h = { recommend, limitsFor, coverage, drift, estimate, ...hands };
  const subsets = [];
  for (let mask = 1; mask < 1 << NEEDS.length; mask++) {
    const needs = NEEDS.filter((_, i) => (mask >> i) & 1).map((n) => n.id);
    const r = recommend(needs);
    subsets.push({ mask, needs, ids: r.ids, limits: r.limits.length, covered: r.coverage.count, gaps: r.coverage.gaps.length, suggested: r.suggested.map((s) => s.id) });
  }
  const r = gen(seed);
  let throws = 0, calls = 0, estimateOk = 0, picked = 0;
  const known = PRODUCTS.map((p) => p.id).concat(NEEDS.map((n) => n.id));
  const wild = () => pick(r, WEIRD.concat(known));
  const mix = (...fs) => pick(r, fs)();
  const int = () => Math.floor(r() * 1000);
  const num = () => mix(int, int, int, int, int, int, int, wild, wild, wild);
  const bag = () => { const n = Math.floor(r() * 5); return Array.from({ length: n }, wild); };
  const attempt = (f) => { calls++; try { return f(); } catch { throws++; return undefined; } };
  for (let i = 0; i < fuzz; i++) {
    const rec = attempt(() => h.recommend(mix(bag, wild)));
    if (rec && rec.ids.length > 0) picked++;
    attempt(() => h.limitsFor(mix(bag, wild)));
    attempt(() => h.coverage(mix(bag, wild)));
    attempt(() => h.drift(wild(), wild()));
    const est = attempt(() => h.estimate({ incidents: num(), hours: num(), hourly: num(), cutPct: num(), runCost: num() }));
    if (est && est.ok === true) estimateOk++;
    attempt(() => h.estimate(wild()));
  }
  const all = limitsFor(PRODUCTS.map((p) => p.id));
  return {
    v: 'provable-agent-trust-run/1', seed, fuzz,
    stages: STAGES.length,
    products: PRODUCTS.map((p) => ({ id: p.id, stage: p.stage, url: p.url, killed: p.gate.killed, total: p.gate.total, reds: p.reds.length, hasStatus: p.status.length })),
    totals: totals(),
    subsets,
    allLimits: all.length,
    empty: { ids: recommend([]).ids.length, gaps: coverage([]).gaps.length },
    fuzzResult: { calls, throws, picked, estimateOk },
  };
}

export default { SEED, FUZZ, makeRun };
