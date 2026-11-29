import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const {loadPaperCoverage, updateReadme} = createRequire(import.meta.url)('../lib/node/paper-coverage.cjs');
const mode = process.argv[2] || '--check';
if (!['--check', '--write', '--report'].includes(mode)) throw new Error('Use --check, --write or --report');
const coverage = loadPaperCoverage(root);
if (mode === '--report') console.log(JSON.stringify(coverage, null, 2));
else {
  const file = resolve(root, 'README.md'), before = readFileSync(file, 'utf8'), after = updateReadme(before, coverage);
  if (mode === '--write') {
    if (before !== after) writeFileSync(file, after);
    console.log('Updated README paper and question/result counts from public records.');
  } else if (before !== after) {
    console.error('README paper or question/result counts are stale. Run npm run update:coverage.'); process.exitCode = 1;
  } else console.log(`PASS: README paper and question/result counts; ${coverage.total} distinct research papers across areas.`);
}
