// app.js — the page. The kernels above it are this build's gated code, inlined byte for byte; the house kit draws.
// Every number it writes is worked out here from the registry (SUITE) or from data/run.json by src/claims.mjs.
// With no run, it says "sealing now".
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getJSON = async (p) => { try { const r = await fetch(p); return r.ok ? await r.json() : null; } catch { return null; } };
const SEALING = '<span class="tag gd">sealing now</span>';
const S = { run: null, published: null, verdicts: [], crystal: null };
const gbp = (n) => '£' + Number(n).toLocaleString('en-GB');
const TAG = { pass: ['cy', 'pass'], fail: ['rd', 'fail · kept'], wait: ['gd', 'not run'], note: ['off', 'known limit'] };

function cards() {
  return SUITE.PRODUCTS.map((p) => {
    const tags = p.status.map((s) => `<span class="tag ${TAG[s.verdict][0]}" title="${esc(s.text)}">${esc(s.id)} · ${TAG[s.verdict][1]}</span>`).join('');
    const detail = p.status.map((s) => `<p><b>${esc(s.id)}</b> ${esc(s.text)}</p>`).join('');
    const reds = p.reds.map((r) => `<p>${esc(r.text)}</p>`).join('');
    return `<div class="act lift reveal" id="card-${esc(p.id)}"><span class="num">${p.stage + 1} · ${esc(SUITE.STAGES[p.stage])}</span><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p>`
      + `<div class="card-gate">${p.gate.killed}/${p.gate.total} <span>planted bugs killed</span></div><div class="card-tags">${tags}</div>`
      + `<a class="btn primary" href="${esc(p.url)}">Open the live product ↗</a>`
      + `<details class="honest"><summary>Who it is for, and its claims in full</summary><div class="in"><p><b>For</b> ${esc(p.who.join('; '))}.</p>${detail}<p>${esc(p.walk.note)}</p></div></details>`
      + `<details class="honest"><summary>Its ${p.reds.length} limits</summary><div class="in">${reds}</div></details></div>`;
  }).join('');
}
function limitSummary() {
  const t = { ...SUITE.totals(), partial: SUITE.PRODUCTS.filter((p) => p.walk.ran < p.walk.of).length };
  return `${t.reds} stated limits across ${t.products} products. ${t.failed} claim failed and is kept in red (the Black Box root-cause claim). ${t.waiting} claim has not been run (Data Rights erasure). All buyer walkthroughs are simulated; ${t.partial} of the ${t.products} came back incomplete.`;
}
function limitList() {
  return SUITE.PRODUCTS.map((p) => `<p><b>${esc(p.name)}</b> <a href="${esc(p.url)}">live page ↗</a></p>` + p.reds.map((r) => `<p>${esc(r.text)}</p>`).join('')).join('');
}
function needsBox() {
  return SUITE.NEEDS.map((n) => `<label class="need"><input type="checkbox" value="${esc(n.id)}"> <span>${esc(n.label)}</span></label>`).join('');
}
const ticked = () => Array.from(document.querySelectorAll('#needs input')).filter((i) => i.checked).map((i) => i.value);
function recommend() {
  const r = SUITE.recommend(ticked());
  Array.from(document.querySelectorAll('#pipe li')).forEach((li) => li.classList.toggle('on', r.ids.includes(li.dataset.id)));
  if (!r.ids.length) { $('recOut').innerHTML = 'Tick a worry, then press the button.'; return r; }
  const name = (id) => SUITE.PRODUCTS.find((p) => p.id === id);
  const list = r.ids.map((id) => `<li><b>${esc(name(id).name)}</b> · <a href="${esc(name(id).url)}">live page ↗</a></li>`).join('');
  const more = r.suggested.map((s) => `<li><b>${esc(name(s.id).name)}</b>, offered as a pairing: ${esc(s.because)}</li>`).join('');
  const lims = r.limits.map((l) => `<li class="lim">${esc(l.text)}</li>`).join('');
  $('recOut').innerHTML = `<b>You need ${r.ids.length} of the 5.</b><ul>${list}</ul>`
    + (more ? `<b>Worth a look as well</b><ul>${more}</ul>` : '')
    + `<b>Covers ${r.coverage.count} of ${r.coverage.total} stages.</b> ${r.coverage.gaps.length ? 'Open: ' + esc(r.coverage.gaps.join(', ')) + '.' : 'None open.'}`
    + `<br><b>The ${r.limits.length} limits that come with them</b><ul>${lims}</ul>`;
  return r;
}
async function checkLive() {
  const btn = $('driftBtn'), out = $('driftOut');
  btn.disabled = true; out.innerHTML = 'Reading the five live pages…';
  const rows = [];
  for (const p of SUITE.PRODUCTS) {
    let text = null, status = 'could not be reached from this browser';
    try { const r = await fetch(p.url); status = 'answered ' + r.status; text = r.ok ? await r.text() : null; } catch { text = null; }
    const d = SUITE.drift(p.id, text);
    rows.push(`<div>${d.ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>'} <b>${esc(p.name)}</b>: ${esc(status)}${text === null ? '' : d.ok ? ', and it still says what this page quotes' : ', but it no longer carries: ' + esc(d.missing.join(', '))}</div>`);
  }
  out.innerHTML = rows.join('');
  btn.disabled = false;
}
const fields = ['nIncidents', 'nHours', 'nHourly', 'nCut', 'nRun'];
const num = (v) => { const s = String(v).replace(/[,\s£]/g, ''); return /^\d{1,13}$/.test(s) ? Number(s) : NaN; };
function work() {
  const [incidents, hours, hourly, cutPct, runCost] = fields.map((f) => num($(f).value));
  const e = SUITE.estimate({ incidents, hours, hourly, cutPct, runCost });
  $('estOut').innerHTML = e.ok
    ? `Incidents now cost you <b>${gbp(e.now)}</b> a year (${incidents} × ${hours} hours × ${gbp(hourly)}). A ${cutPct}% cut saves <b>${gbp(e.saving)}</b>. You spend ${gbp(e.runCost)} to run it. Net: <b class="${e.negative ? 'fail' : 'pass'}">${e.negative ? '−' : ''}${gbp(Math.abs(e.net))}</b>${e.negative ? ' (a loss at this cut)' : ''}. This is your figures only; the cut is your assumption, not our claim.`
    : esc(e.why === 'Every figure must be a whole number of at least 0.' ? 'Fill all five boxes with whole numbers.' : e.why);
}
function example() {
  [12, 40, 60, 50, 5000].forEach((v, i) => { $(fields[i]).value = String(v); });
  work();
  $('estOut').innerHTML += ' <span class="pend">(Made-up figures, to show the sums. Use your own.)</span>';
}

function build() {
  $('cards').innerHTML = cards();
  $('limitSummary').innerHTML = esc(limitSummary());
  $('limitList').innerHTML = limitList();
  $('needs').innerHTML = needsBox();
}
function render() {
  S.verdicts = CLAIMS.verdicts(S.run);
  const rc = CLAIMS.receipts(S.run);
  $('receipts').innerHTML = rc.length ? rc.map((r) => `<div class="stat reveal"><div class="n"><span class="now">${esc(r.n)}</span></div><div class="lab">${esc(r.label)}</div><a class="src" href="${esc(r.src)}">${esc(r.srcLabel)} ↗</a></div>`).join('') : `<div class="stat reveal"><div class="n"><span class="wait">—</span></div><div class="lab">The first sealed run. ${SEALING}</div></div>`;
  $('claimStack').innerHTML = S.verdicts.map((v) => `<div class="srow ${v.pass === false ? 'red' : v.pass === null ? 'gold' : ''}"><div class="d">${v.id}</div><div class="nm"><b>${esc(v.name)}</b><span>${esc(v.result)}</span>${v.pass === true ? '<span class="tag cy">pass</span>' : v.pass === false ? '<span class="tag rd">fail · kept</span>' : SEALING}</div></div>`).join('');
  const n = (p) => S.verdicts.filter((v) => v.pass === p).length;
  $('facet').innerHTML = S.run ? 'Each lit face is a tested claim · point at one' : 'Sealing now · the gold faces are its claims';
  if (S.crystal) S.crystal.setFaces(Array.from({ length: 32 }, (_, i) => (S.verdicts[i] ? (S.verdicts[i].pass === true ? 1 : S.verdicts[i].pass === false ? 3 : 2) : 0)));
}
function rejudge() {
  if (!S.run) { $('rejudgeOut').innerHTML = 'There is no recorded run yet: every claim is pending.'; return; }
  const { seal, ...recorded } = S.run;
  const again = RUN.makeRun();
  const same = JSON.stringify(again) === JSON.stringify(recorded);
  const v = CLAIMS.verdicts(again);
  $('rejudgeOut').innerHTML = `<span class="${same ? 'pass' : 'fail'}">${same ? 'The run made again here is the committed run, byte for byte.' : 'The run made here is NOT the committed run.'}</span> ${v.map((x) => `${x.id} ${x.pass === true ? 'pass' : x.pass === false ? 'FAIL' : 'pending'}`).join(', ')}`;
}
const ready = (async () => {
  const published = await getJSON('data/published.json');
  S.published = published;
  S.run = published && published.run ? await getJSON('data/run.json') : null;   // asked for only when it is on file
  build();
  render();
  $('saveResult').addEventListener('click', saveResult);
  $('recommend').addEventListener('click', recommend);
  Array.from(document.querySelectorAll('#needs input')).forEach((i) => i.addEventListener('change', recommend));
  $('driftBtn').addEventListener('click', checkLive);
  $('rejudge').addEventListener('click', rejudge);
  $('estimate').addEventListener('click', work);
  $('example').addEventListener('click', example);
  S.crystal = CRYSTAL.mount($('crystal'), { energy: 0.9 });
  if (S.crystal) { render(); S.crystal.onHover((i) => { const v = S.verdicts[i]; if (v) $('facet').innerHTML = `<b>${v.id} ${esc(v.name)}</b> · ${v.pass === true ? 'pass' : v.pass === false ? 'FAIL, kept' : 'sealing now'} · ${esc(v.result)}`; }); HOUSE.bindScroll(S.crystal, 0.9); }
  HOUSE.reveal(document); HOUSE.light(document);
})();
window.__build = { ready, S, render, rejudge, recommend, checkLive, work, example };

// save what is on the glass, as it stands: every answer, and what the visitor typed
function saveResult() {
  const lines = [document.title, location.href.split('#')[0], new Date().toISOString(), ''];
  for (const g of document.querySelectorAll('.glass')) {
    lines.push(g.innerText.trim());
    for (const el of g.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=password]),select,textarea')) if (el.value) lines.push((el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].innerText.split('\n')[0].trim()) || el.id) + ': ' + el.value);
    lines.push('', '---', '');
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
  a.download = 'provable-agent-trust-result.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
