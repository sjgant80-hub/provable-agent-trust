// walk.mjs — the simulated buyer walkthrough. Six scripted readers (a role, and the questions that role asks first) open
// the built page cold. For each question the script looks for the answer in the page's own words (the whole page, folded
// parts included, because a click opens them). It then follows every link on the page. These are scripts, not customers.
//   node scripts/walk.mjs [--links]     --links also fetches every outside link and the five product pages
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('index.html', 'utf8');
const body = html.slice(html.indexOf('<body>')).replace(/<script[\s\S]*?<\/script>/g, ' ');
const text = body.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
const PEOPLE = {
  CEO: [
    ['What is it, in one sentence, at the top?', /Five live products that record an agent, prove who it is/],
    ['Is it proven, and how?', /planted bugs/],
    ['What can go wrong, and where is that said?', /Every red, carried forward/],
    ['What do I ask my board to approve?', /sandbox pilot/],
    ['Who do I talk to?', /ai-nativesolutions\.com/],
    ['Is this finished?', /demo-ready and gated/],
  ],
  CFO: [
    ['What will it cost me?', /No price is set here/],
    ['How do I compare with what I pay now?', /per-seat/],
    ['Can I put in my own numbers?', /Your own numbers/],
    ['Does it show me a loss as well as a saving?', /a loss at this cut|negative/i],
    ['Who supports it, and on what terms?', /No support contract/],
    ['Is it free to use, legally?', /MIT licence/],
  ],
  COO: [
    ['What if my AI supplier vanishes?', /provider goes down|vanished|provider disappears/i],
    ['What gets worse when it does?', /15 of 24/],
    ['In what order do I roll it out?', /Start with one/],
    ['Who has to do the integration work?', /What you build/],
    ['Do the five work together today?', /do not yet pass records to each other/],
  ],
  CISO: [
    ['What cryptography, and is it reviewed?', /Ed25519/],
    ['Is it post-quantum?', /not post-quantum/],
    ['What if a key is stolen?', /head start/],
    ['Has anyone independent tested it?', /independent (security )?review/],
    ['Where does my data go?', /sends nothing anywhere/],
    ['Is there an attack kit I can use on it?', /attack kit/],
  ],
  DPO: [
    ['Can a person\'s data be removed from what an agent learned?', /erasure|Erase|erase/],
    ['Has erasure been tested?', /erasure test has not been run|has not been run/],
    ['How far does erasure reach?', /repository only/],
    ['Was any real personal data used?', /None\. Every sealed run uses invented/],
    ['Which laws does it help with?', /GDPR/],
  ],
  Regulator: [
    ['How would I check an agent\'s history?', /re-run|replay/],
    ['Is the data real?', /invented/],
    ['Can the history be quietly rewritten?', /anchor/],
    ['Is any of it certified or approved?', /No regulator has approved|certified/],
    ['Which duties is it relevant to?', /EU AI Act/],
    ['Is the buyer walkthrough real customers?', /simulated/i],
  ],
};
const rows = [];
for (const [who, qs] of Object.entries(PEOPLE)) for (const [q, re] of qs) rows.push({ who, q, found: re.test(text) });
const out = { rows, unanswered: rows.filter((r) => !r.found).map((r) => `${r.who}: ${r.q}`) };
if (process.argv.includes('--links')) {
  const links = [...new Set([...body.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]))];
  out.links = [];
  for (const u of links) { try { const r = await fetch(u, { redirect: 'follow' }); out.links.push({ u, status: r.status }); } catch (e) { out.links.push({ u, status: 0 }); } }
}
console.log(`${rows.filter((r) => r.found).length} of ${rows.length} questions answered on the page`);
for (const u of out.unanswered) console.log('  NOT ANSWERED  ' + u);
for (const l of out.links || []) console.log(`  ${l.status}  ${l.u}`);
writeFileSync(process.env.WALK_OUT || 'walk-last.json', JSON.stringify(out, null, 1));
process.exit(out.unanswered.length || (out.links || []).some((l) => l.status !== 200) ? 1 : 0);
