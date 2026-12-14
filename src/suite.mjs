// suite.mjs — the five products of Provable Agent Trust as DATA, and the small pure functions that read it:
//   recommend(needs)     which of the five a buyer needs for the worries they tick, in pipeline order, with the limits
//                        of exactly those products carried along, the stages left uncovered, and pairings worth a look
//   limitsFor(ids)       every limit (every red) of the named products, none dropped
//   coverage(ids)        which of the five pipeline stages the named products cover, and which they leave open
//   totals()             the suite's headline sums, worked out from the registry
//   drift(id, text)      does a product's live page still say what this page quotes about it? (text = its page)
//   estimate(inputs)     the buyer's own numbers: what their agent incidents cost now, what a cut would save, the net
// Pure and total: no network, no clock, no random. Anything that is not understood is refused or ignored, never thrown.
// The figures quoted for each product are copied from that product's own live page on 14 December 2026; drift() is how
// the page checks they are still there. The suite adds NO claim of its own about a product.

export const STAGES = ['RECORD', 'IDENTITY', 'DATA RIGHTS', 'CONTINUITY', 'AUDIT'];

const P = (o) => Object.freeze(o);
export const PRODUCTS = Object.freeze([
  P({ id: 'ai-black-box', stage: 0, name: 'AI Black Box', url: 'https://sjgant80-hub.github.io/ai-black-box/', repo: 'sjgant80-hub/ai-black-box',
    line: 'A tamper-evident flight recorder for AI agents, with replay that finds which input caused a decision.',
    who: ['Risk and audit teams', 'Heads of AI who must explain an incident', 'Regulated firms that keep records of automated decisions'],
    gate: { killed: 322, total: 322, files: 10 },
    status: [
      { id: 'B1', verdict: 'pass', text: 'Every recorded decision carries all eight fields: 30 of 30 incidents.' },
      { id: 'B2', verdict: 'pass', text: '720 of 720 tamperings caught by the named check; a bare hash chain let 300 relinked edits through.' },
      { id: 'B3', verdict: 'pass', text: 'The prompt rebuilt from the record matched 30 of 30; pinned replays made the recorded decision 58 of 60.' },
      { id: 'B4', verdict: 'pass', text: 'Two models parted on 26 of 30 incidents, and the diff reproduced the other model\'s decision 30 of 30.' },
      { id: 'B5', verdict: 'fail', text: 'Root cause: FAILED and kept red. The model approved only 3 of 30 incidents (the bar needed 10), and harmless inputs were blamed 5 of 21 times.' },
    ],
    reds: [
      { id: 'bb-b5', text: 'Claim B5 (root-cause finding) failed and stays red: removing one input found the planted cause 3 of 3 times, but only 3 of 30 incidents could be ruled on, and harmless inputs were blamed 5 of 21 times (bar: at most 10%).' },
      { id: 'bb-det', text: 'Replay is not bit-for-bit repeatable: pinned replays gave the recorded decision 58 of 60 times and the same words 51 of 60.' },
      { id: 'bb-sig', text: 'Its signature is a hash-based one-time scheme built from SHA-256 only. It is not a standard scheme and has had no independent review.' },
      { id: 'bb-real', text: 'Every incident is invented, and no real-customer run has been made.' },
    ],
    probes: { gate: 'gateKilled">322</span> of <span data-bind="gateTotal">322', red: 'Why B5 is red' },
    walk: { ran: 5, of: 5, note: 'Five simulated buyers read it; its page lists their gaps and what was done about each.' } }),
  P({ id: 'ai-sovereign-identity', stage: 1, name: 'AI Sovereign Identity', url: 'https://sjgant80-hub.github.io/ai-sovereign-identity/', repo: 'sjgant80-hub/ai-sovereign-identity',
    line: 'A signed identity for every agent, and authority that is enforced: what it may do alone, what needs a human, what is refused.',
    who: ['CISOs and security architects', 'Treasury and procurement leaders', 'Marketplaces that host other people\'s agents'],
    gate: { killed: 415, total: 415, files: null },
    status: [
      { id: 'RUN', verdict: 'pass', text: 'The recorded run (issue, ask, escalate, refuse, transfer, steal, revoke, audit, attack) is made again byte for byte in CI.' },
      { id: 'RED', verdict: 'pass', text: '33 attempts to break the ledger, each stopped at the check that names it.' },
      { id: 'A6', verdict: 'note', text: 'Its own recorded run predicts a limit and shows it: a cut-back ledger audits clean without an outside anchor, and is caught with one.' },
    ],
    reds: [
      { id: 'id-anchor', text: 'A ledger cut back to an earlier point still audits clean unless an outside anchor was published; the anchor is the point, and it is a practice to adopt, not something the code forces.' },
      { id: 'id-stolen', text: 'A stolen key has a head start: in its recorded run a thief got £340 in 2 approved actions before the key was reported.' },
      { id: 'id-pq', text: 'Ed25519 is not post-quantum. This is accepted and written down, not hidden; a deployment must plan a move to a post-quantum signature.' },
      { id: 'id-scope', text: 'No independent security review. The recorder is trusted for the clock. It governs only what is routed through it, covers one agent not a fleet, has no connector to any bank or marketplace, and has no erasure design for a chained ledger.' },
      { id: 'id-walk', text: 'Buyer walkthrough: only 2 of 5 simulated readers came back (the machine ran out of memory), so nothing is claimed for the other three.' },
    ],
    probes: { gate: '415/415 killed', red: 'not post-quantum' },
    walk: { ran: 2, of: 5, note: 'Only 2 of 5 simulated readers came back; the rest did not finish.' } }),
  P({ id: 'git-revert-for-ai', stage: 2, name: 'AI Data Rights', url: 'https://sjgant80-hub.github.io/git-revert-for-ai/', repo: 'sjgant80-hub/git-revert-for-ai',
    line: 'Version control for what an agent has learned: revert it, name what an item influenced, and rebuild without a person\'s data.',
    who: ['Data protection officers', 'Teams running agents that learn from customer data', 'Anyone who must honour a consent withdrawal or an erasure request'],
    gate: { killed: 394, total: 394, files: 8 },
    status: [
      { id: 'C1', verdict: 'pass', text: 'Revert restores the exact prior state and all 40 held answers: 30 of 30 trials; the control changed 22 to 32 of 40.' },
      { id: 'A1', verdict: 'pass', text: 'Attribution named the planted item exactly 30 of 30; items never seen named nothing.' },
      { id: 'E1', verdict: 'wait', text: 'Erasure: built and sealed, but NOT RUN. It waits for the owner\'s written go. Nothing is claimed for it.' },
    ],
    reds: [
      { id: 'dr-e1', text: 'The erasure claim (E1) has not been run. It touches customer data, so its run waits for the owner. No erasure result exists yet.' },
      { id: 'dr-reach', text: 'Erasure reaches the repository only. Copies, source systems, provider logs and base model weights are outside it.' },
      { id: 'dr-ledger', text: 'The ledger detects tampering but is unsigned, and nothing authenticates who reverts or erases.' },
      { id: 'dr-tomb', text: 'The tombstone hash of a guessable name can be reversed by guessing. The advice is to use opaque ids; it is not enforced.' },
      { id: 'dr-scale', text: 'Nothing is tested on a real, non-additive model adapter or at scale, the suspicion detector is not measured, and there has been no independent re-run.' },
    ],
    probes: { gate: 'gateKilled">394</span>', red: 'E1, erasure' },
    walk: { ran: 3, of: 3, note: 'Three simulated buyers read it twice; page-closable gaps were fixed, and the open ones are on its page.' } }),
  P({ id: 'ai-continuity-engine', stage: 3, name: 'AI Continuity Engine', url: 'https://sjgant80-hub.github.io/ai-continuity-engine/', repo: 'sjgant80-hub/ai-continuity-engine',
    line: 'A tested disaster-recovery plan for AI: a portable bundle, behavioural contracts, and a drill that names what gets worse when a provider vanishes.',
    who: ['COOs and heads of operations', 'CTOs worried about one AI supplier', 'Regulated firms with exit-plan duties'],
    gate: { killed: 441, total: 441, files: 14 },
    status: [
      { id: 'K1', verdict: 'pass', text: '1998 of 1998 single-field edits to the portable bundle were refused by the named check.' },
      { id: 'K2', verdict: 'pass', text: 'Planted breaches of the 6 behavioural contracts found: 106 of 106, none extra.' },
      { id: 'K3', verdict: 'pass', text: 'Five models compared on one suite with dated receipts; the incumbent re-run 13.7 hours later drifted on 0 tasks.' },
      { id: 'K4', verdict: 'pass', text: 'Four provider-loss drills kept state; with every cloud provider gone, a local model served all tasks in 46.4 s.' },
    ],
    reds: [
      { id: 'ct-worse', text: 'With every cloud provider gone, the local model serves all 24 tasks but 15 of 24 are worse, there are 12 contract breaks, and in-flight work that needs memory was right 0 of 3 times. This is continuity of service, not of quality.' },
      { id: 'ct-real', text: 'No real-customer run has been made; it waits for the owner. All tasks are made up.' },
      { id: 'ct-sig', text: 'The signature is a textbook hash-based scheme, not a standard one; the demo key is public; there has been no independent review.' },
      { id: 'ct-gaps', text: 'Two hosted providers were rate-limited, so none of their replies are on the tape; a third was too slow to meet the 30 s bar and was left out.' },
    ],
    probes: { gate: '441/441 mutants killed', red: '15 of 24 tasks were worse' },
    walk: { ran: 3, of: 3, note: 'Three simulated buyers walked it; their gaps were fixed before this suite was written.' } }),
  P({ id: 'ai-public-interest-auditor', stage: 4, name: 'AI Public Interest Auditor', url: 'https://sjgant80-hub.github.io/ai-public-interest-auditor/', repo: 'sjgant80-hub/ai-public-interest-auditor',
    line: 'An independent public register for AI in public services: were the promised savings delivered, how often is it wrong, and where does the same failure recur across departments?',
    who: ['Regulators and auditors', 'Public bodies that must show their AI works', 'Journalists and oversight committees'],
    gate: { killed: 456, total: 456, files: 11 },
    status: [
      { id: 'A1-A5', verdict: 'pass', text: 'Records validated, savings recomputed from the figures, rates pooled, tampering caught, patterns found: all pass on an invented public sector.' },
      { id: 'A6', verdict: 'pass', text: 'Never throws on hostile input: 0 throws in 39,000 calls. Its first sealed run FAILED this claim (102 throws), was fixed and resealed; both runs are kept.' },
    ],
    reds: [
      { id: 'au-synth', text: 'Everything in it is invented: 18 systems, 6 public bodies, every figure. No real government data has been audited.' },
      { id: 'au-chain', text: 'A history chain on its own catches only 22 of 57 rewrites, and 0 of the 26 that re-hash. The published anchors are what catch the rest.' },
      { id: 'au-first', text: 'Its first sealed run failed claim A6 (102 throws in 39,000 hostile calls). It was fixed and resealed. The failed run is kept on its page.' },
      { id: 'au-walk', text: 'Buyer walkthrough: 2 of 3 simulated readers came back; the third timed out, so nothing is claimed for it.' },
    ],
    probes: { gate: 'gateKilled">456</span> of', red: 'invented' },
    walk: { ran: 2, of: 3, note: '2 of 3 simulated readers came back; the third timed out.' } }),
]);

export const NEEDS = Object.freeze([
  P({ id: 'reconstruct', product: 'ai-black-box', label: 'After an incident I must show what the agent saw and why it decided' }),
  P({ id: 'authority', product: 'ai-sovereign-identity', label: 'Agents spend money or act in our name, and I must prove what each was allowed to do' }),
  P({ id: 'personal', product: 'git-revert-for-ai', label: 'Agents learn from personal data, and consent can be withdrawn' }),
  P({ id: 'outage', product: 'ai-continuity-engine', label: 'If our AI provider vanished or changed terms, work must carry on' }),
  P({ id: 'oversight', product: 'ai-public-interest-auditor', label: 'Outsiders (a regulator, the public, a board) must be able to check what AI promised' }),
]);

// Pairings are advice, never a requirement: the five are separate products and can each be used alone.
export const PAIRINGS = Object.freeze([
  P({ when: 'oversight', add: 'ai-black-box', why: 'An audit is only as good as the records behind the figures; a flight recorder gives it something to check against.' }),
  P({ when: 'authority', add: 'ai-black-box', why: 'Authority says what an agent may do; a recorder shows what it saw when it asked.' }),
  P({ when: 'personal', add: 'ai-black-box', why: 'To revert or erase, you must know which decisions an item touched; a record makes that findable.' }),
  P({ when: 'outage', add: 'ai-sovereign-identity', why: 'When work moves to a fallback, the fallback agent needs its own bounded authority, not the incumbent\'s by accident.' }),
]);

const isStr = (x) => typeof x === 'string';
const idsOf = (x) => (Array.isArray(x) ? x.filter(isStr) : []);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const inOrder = (ids) => PRODUCTS.filter((p) => ids.includes(p.id)).map((p) => p.id);

export function limitsFor(ids) {
  const want = idsOf(ids);
  return PRODUCTS.filter((p) => want.includes(p.id)).flatMap((p) => p.reds.map((r) => ({ product: p.id, id: r.id, text: r.text })));
}

export function coverage(ids) {
  const want = idsOf(ids);
  const covered = PRODUCTS.filter((p) => want.includes(p.id)).map((p) => STAGES[p.stage]);
  const gaps = STAGES.filter((s) => !covered.includes(s));
  return { covered, gaps, count: covered.length, total: STAGES.length };
}

export function recommend(needs) {
  const want = idsOf(needs);
  const picked = NEEDS.filter((n) => want.includes(n.id));
  const ids = inOrder(picked.map((n) => n.product));
  const suggested = [];
  for (const pr of PAIRINGS) {
    const gives = want.includes(pr.when), has = ids.includes(pr.add), already = suggested.some((s) => s.id === pr.add);
    if (gives && !has && !already) suggested.push({ id: pr.add, because: pr.why, for: pr.when });
  }
  return { needs: picked.map((n) => n.id), ids, suggested, limits: limitsFor(ids), coverage: coverage(ids) };
}

export function totals() {
  return {
    products: PRODUCTS.length,
    killed: PRODUCTS.reduce((a, p) => a + p.gate.killed, 0),
    total: PRODUCTS.reduce((a, p) => a + p.gate.total, 0),
    reds: PRODUCTS.reduce((a, p) => a + p.reds.length, 0),
    failed: PRODUCTS.reduce((a, p) => a + p.status.filter((s) => s.verdict === 'fail').length, 0),
    waiting: PRODUCTS.reduce((a, p) => a + p.status.filter((s) => s.verdict === 'wait').length, 0),
  };
}

// drift(id, text) → null for an id that is not one of the five; otherwise whether the live page still carries the
// gate figure and the red this page quotes for it
export function drift(id, text) {
  const p = byId(id);
  if (p === undefined) return null;
  const t = isStr(text) ? text : '';
  const missing = [];
  if (!t.includes(p.probes.gate)) missing.push('gate');
  if (!t.includes(p.probes.red)) missing.push('red');
  return { id: p.id, ok: missing.length === 0, missing };
}

const MAX = 1e12;
const whole = (x, hi) => Number.isInteger(x) && x >= 0 && x <= hi;
// estimate({ incidents, hours, hourly, cutPct, runCost }) → money in whole pounds. cost now = incidents x hours x hourly
// (a year of investigating agent incidents); saving = that, cut by cutPct, rounded DOWN; net = saving less what it costs
// the buyer to run the products. The buyer chooses every figure: none is supplied here. A negative net is shown as one.
export function estimate(input) {
  const o = input !== null && typeof input === 'object' ? input : {};
  const { incidents, hours, hourly, cutPct, runCost } = o;
  if (!whole(incidents, MAX) || !whole(hours, MAX) || !whole(hourly, MAX) || !whole(runCost, MAX)) return { ok: false, why: 'Every figure must be a whole number of at least 0.' };
  if (!whole(cutPct, 100)) return { ok: false, why: 'The cut must be a whole percentage from 0 to 100.' };
  const now = incidents * hours * hourly;
  if (!Number.isSafeInteger(now)) return { ok: false, why: 'Those figures are too large to add up exactly.' };
  const saving = Math.floor((now * cutPct) / 100), net = saving - runCost;
  return { ok: true, now, saving, runCost, net, negative: net < 0 };
}

export default { STAGES, PRODUCTS, NEEDS, PAIRINGS, recommend, limitsFor, coverage, totals, drift, estimate };
