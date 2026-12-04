import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {build} from 'esbuild';

const root = fileURLToPath(new URL('../..', import.meta.url));
const bundled = await build({entryPoints: [join(root, 'src/features/questions/context.ts')],
  bundle: true, write: false, format: 'esm', platform: 'node', target: 'node24', logLevel: 'silent'});
const {concepts, questionConcepts, contextSearchText} = await import(
  `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);

test('frontend shared definitions exactly match canonical concept files', () => {
  const files = readdirSync(join(root, 'data/questions/concepts')).filter(file => file.endsWith('.json'));
  assert.equal(new Set(concepts.map(concept => concept.id)).size, concepts.length);
  assert.deepEqual(concepts.map(concept => concept.id + '.json').sort(), files.sort());
  for (const concept of concepts) assert.deepEqual(concept,
    JSON.parse(readFileSync(join(root, 'data/questions/concepts', concept.id + '.json'))));
});

test('search indexes local definitions, shared concepts and examples, without importing their citations as results', () => {
  const context = {setup: [{title: 'Synthetic setup', body: 'construction wording'}],
    definitions: [{title: 'Synthetic local definition', body: 'local notation wording'}],
    examples: [{title: 'Synthetic example', body: 'example wording'}], concept_ids: [concepts[0].id]};
  for (const text of ['construction wording', 'local notation wording', 'example wording', concepts[0].body]) {
    assert(contextSearchText(context).includes(text));
  }
  assert.equal(contextSearchText(), '');
  assert.deepEqual(questionConcepts(), []);
  assert.throws(() => questionConcepts({concept_ids: ['synthetic-missing']}), /unavailable/);
});

test('all referenced reading blocks have renderable untrusted mathematics', async () => {
  const {default: katex} = await import('katex');
  const blocks = [...concepts];
  for (const file of readdirSync(join(root, 'data/questions/problems')).filter(file => file.endsWith('.json'))) {
    const {context} = JSON.parse(readFileSync(join(root, 'data/questions/problems', file)));
    if (context) blocks.push(...context.setup ?? [], ...context.definitions ?? [], ...context.examples ?? []);
  }
  for (const block of blocks) for (const text of [block.title, block.body]) {
    const tokens = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g;
    assert.doesNotMatch(text.replace(tokens, ''), /(?<!\\)\$/, `${block.id}: unmatched or multiline inline delimiter`);
    for (const match of text.matchAll(tokens)) {
      const token = match[0], wide = token.startsWith('$$') || token.startsWith('\\');
      if (token.includes('\\begin{aligned}')) assert(token.startsWith('$$') || token.startsWith('\\['), `${block.id}: alignment must be display math`);
      assert.doesNotThrow(() => katex.renderToString(token.slice(wide ? 2 : 1, wide ? -2 : -1),
        {throwOnError: true, trust: false, strict: 'error', maxSize: 20, maxExpand: 200}), block.id);
    }
  }
});
