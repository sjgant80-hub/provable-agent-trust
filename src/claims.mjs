// claims.mjs — this build's claims, each a verdict worked out from the recorded run and nothing else. A claim with no
// run behind it is PENDING (pass: null): never passed, never failed, by default. The bars below are written in CLAIMS.md
// BEFORE the run, and the seal (node scripts/seal.mjs) freezes both files.
//
//   CLAIMS                the claims, each with its bar in words and the test that rules on a run
//   verdicts(run)         → [{ id, name, bar, pass, result }]
//   receipts(run)         → the page's receipts: [{ n, label, src }], or [] while nothing is measured
// Pure and total: a run that is not whole is refused (every claim pending), never thrown at.
import { PRODUCTS, NEEDS, STAGES } from './suite.mjs';

const get = (o, k) => { try { return o == null ? undefined : o[k]; } catch { return undefined; } };
const arr = (o, k) => { const v = get(o, k); return Array.isArray(v) ? v : []; };
const int = Number.isInteger;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fix = (n) => String(n);

// what the recommender must name for a set of needs, worked out here from the data and not from the recommender
const expectIds = (needs) => PRODUCTS.filter((p) => NEEDS.some((n) => needs.includes(n.id) && n.product === p.id)).map((p) => p.id);
const redsOf = (ids) => PRODUCTS.filter((p) => ids.includes(p.id)).reduce((a, p) => a + p.reds.length, 0);

export const CLAIMS = [
  { id: 'S1', name: 'The registry is whole', bar: 'all five products are present in pipeline order, each with its live page on github.io, a gate with every planted bug killed, at least one claim and at least one stated limit',
    test: (run) => {
      const ps = arr(run, 'products');
      const ok = ps.filter((p, i) => get(p, 'stage') === i && /^https:\/\/sjgant80-hub\.github\.io\/[a-z0-9-]+\/$/.test(String(get(p, 'url'))) && int(get(p, 'killed')) && get(p, 'killed') > 0 && get(p, 'killed') === get(p, 'total') && get(p, 'reds') >= 1 && get(p, 'hasStatus') >= 1).length;
      return { pass: ps.length === PRODUCTS.length && ok === PRODUCTS.length && get(run, 'stages') === STAGES.length, result: `${ok} of ${ps.length} products whole, in ${get(run, 'stages')} stages` };
    } },
  { id: 'S2', name: 'The right products are named', bar: 'for every one of the 31 ways to tick the five worries, the recommender names exactly the products those worries need, in pipeline order, no more and no fewer',
    test: (run) => {
      const ss = arr(run, 'subsets'), right = ss.filter((s) => same(get(s, 'ids'), expectIds(arr(s, 'needs')))).length;
      return { pass: ss.length === 31 && right === 31, result: `${right} of ${ss.length} combinations name exactly the right products` };
    } },
  { id: 'S3', name: 'Every red travels with its product', bar: 'for every combination, the limits carried equal the sum of the stated limits of the products named, none dropped; the full suite carries all of them',
    test: (run) => {
      const ss = arr(run, 'subsets'), right = ss.filter((s) => get(s, 'limits') === redsOf(arr(s, 'ids'))).length, all = PRODUCTS.reduce((a, p) => a + p.reds.length, 0);
      return { pass: ss.length === 31 && right === 31 && get(run, 'allLimits') === all && get(get(run, 'totals'), 'reds') === all, result: `${right} of ${ss.length} combinations carry every limit; the full suite carries ${get(run, 'allLimits')} of ${all}` };
    } },
  { id: 'S4', name: 'Gaps are named, not hidden', bar: 'covered stages plus open stages always make five; ticking nothing leaves all five open and names no product; every combination reports its open stages',
    test: (run) => {
      const ss = arr(run, 'subsets'), right = ss.filter((s) => get(s, 'covered') + get(s, 'gaps') === STAGES.length && get(s, 'covered') === arr(s, 'ids').length).length, e = get(run, 'empty');
      return { pass: ss.length === 31 && right === 31 && get(e, 'ids') === 0 && get(e, 'gaps') === STAGES.length, result: `${right} of ${ss.length} combinations account for all five stages; ticking nothing leaves ${get(e, 'gaps')} open` };
    } },
  { id: 'S5', name: 'It never throws', bar: 'zero throws in six functions hit with 3000 rounds of garbage each (18,000 calls): wrong types, symbols, bigints, prototype names, huge numbers',
    test: (run) => {
      const f = get(run, 'fuzzResult');
      return { pass: int(get(f, 'calls')) && get(f, 'calls') === 6 * get(run, 'fuzz') && get(run, 'fuzz') >= 3000 && get(f, 'throws') === 0, result: `${get(f, 'throws')} throws in ${get(f, 'calls')} hostile calls` };
    } },
];

const whole = (run) => run !== null && typeof run === 'object' && Array.isArray(get(run, 'subsets')) && Array.isArray(get(run, 'products')) && get(run, 'subsets').length > 0;

export function verdicts(run) {
  return CLAIMS.map((c) => {
    const r = whole(run) ? c.test(run) : { pass: null, result: 'the run has not been made' };
    return { id: c.id, name: c.name, bar: c.bar, pass: r.pass, result: r.result };
  });
}

// the page's receipts. Each carries the place its number can be checked.
export function receipts(run) {
  if (!whole(run)) return [];
  const t = get(run, 'totals');
  return [
    { n: `${fix(arr(run, 'products').length)} of ${fix(PRODUCTS.length)}`, label: 'products live, each with its own gate and its own sealed claims', src: '#products', srcLabel: 'receipt: the five product cards' },
    { n: `${fix(get(t, 'killed'))}/${fix(get(t, 'total'))}`, label: 'planted bugs killed, added up across the five products’ own gates', src: '#products', srcLabel: 'receipt: each card links to its own gate' },
    { n: fix(get(run, 'allLimits')), label: 'stated limits carried into this suite, with nothing dropped', src: '#limits', srcLabel: 'receipt: every limit, listed below' },
  ];
}

export default { CLAIMS, verdicts, receipts };
