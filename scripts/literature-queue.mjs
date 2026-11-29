import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {validateLiteratureQueue, nextPapers} = createRequire(import.meta.url)('../lib/node/literature-queue.cjs');
const root = fileURLToPath(new URL('../', import.meta.url));
const file = path.join(root, '.local/literature/queue.json');
const [mode = '--next', track = 'sha3'] = process.argv.slice(2);
if (!['--next', '--check'].includes(mode)) throw Error('Use --next [track] or --check');
if (!fs.existsSync(file)) {
  console.log('No local literature queue. Public checkout builds and coverage checks do not require it.');
} else {
  const queue = validateLiteratureQueue(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (mode === '--check') console.log(`PASS: ${queue.papers.length} queued papers; search cutoff ${queue.cutoff_date}.`);
  else for (const paper of nextPapers(queue, track)) {
    console.log(`${paper.event_year ?? paper.year} ${paper.venue}${paper.issue ? '(' + paper.issue + ')' : ''} · ${paper.id} · ${paper.status}\n  ${paper.next_action}`);
  }
}
