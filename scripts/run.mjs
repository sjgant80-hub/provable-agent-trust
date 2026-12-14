// run.mjs — make the suite's sealed run, or check the committed one.
//   node scripts/run.mjs           make data/run.json (refuses without a seal; records the seal's own hash)
//   node scripts/run.mjs --check   CI: make it again, from the code alone, and compare byte for byte with data/run.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { makeRun } from '../src/run.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');
if (!existsSync('SEAL.json')) { console.error('no seal: run node scripts/seal.mjs first; a run counts only when it records the seal it was made under'); process.exit(1); }
const made = JSON.stringify({ ...makeRun(), seal: sha(readFileSync('SEAL.json')) }, null, 1) + '\n';
if (process.argv[2] === '--check') {
  const have = existsSync('data/run.json') ? readFileSync('data/run.json', 'utf8').split('\r\n').join('\n') : '';
  console.log(have === made ? 'the run, made again from the code alone, is the committed run' : 'the committed run is NOT what the code makes');
  process.exit(have === made ? 0 : 1);
}
writeFileSync('data/run.json', made);
writeFileSync('data/published.json', JSON.stringify({ v: 'provable-agent-trust-published/1', run: true }, null, 1) + '\n');
console.log('data/run.json written; published.json run: true');
