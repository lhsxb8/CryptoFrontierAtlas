import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';

const bundled = await build({
  entryPoints: [fileURLToPath(new URL('../../src/features/cryptanalysis/ResourceValue.tsx', import.meta.url))],
  bundle: true, write: false, platform: 'node', format: 'cjs', packages: 'external', jsx: 'automatic',
});
const compiled = { exports: {} };
new Function('require', 'module', 'exports', bundled.outputFiles[0].text)(createRequire(import.meta.url), compiled, compiled.exports);
const { ResourceValue } = compiled.exports;
const render = (note, expanded = true) => renderToStaticMarkup(createElement(ResourceValue, {
  resource: { status: 'reported', reported: '2^116', unit: 'bit_operations', qualifier: 'estimate', note },
  expanded,
}));

test('expanded resource notes allow sum wrapping while retaining the native cost expression', () => {
  const note = 'Synthetic budget: 2^4 * (2^16 + 2^32 + 2^48 + 2^64 + 2^80 + 2^96 + 2^112) bit operations.';
  const html = render(note);
  assert.match(html, /class="a-resource-note"/);
  assert.ok(html.includes(`data-native-expression="${note}"`));
  assert.match(html, /\\bigl\(/);
  assert.match(html, /\\bigr\)/);
  for (const exponent of [4, 16, 32, 48, 64, 80, 96, 112]) assert.ok(html.includes(`2^{${exponent}}`));
  assert.doesNotMatch(html, /katex-error|\\left\(|\\right\)/);
});

test('resource-note layout keeps atomic scripts intact and does not expose notes in compact views', () => {
  const note = String.raw`Synthetic bound $2^{\left(n+2^c\right)}$ per attempt.`;
  const expanded = render(note);
  assert.ok(expanded.includes(String.raw`2^{\left(n+2^c\right)}`));
  assert.doesNotMatch(expanded, /katex-error/);
  const compact = render(note, false);
  assert.doesNotMatch(compact, /a-resource-note|Synthetic bound/);
  assert.match(compact, /data-source-expression="2\^116"/);
});
