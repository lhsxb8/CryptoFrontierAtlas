import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
const {assertPublicText} = createRequire(import.meta.url)('../../lib/node/publication-safety.cjs');

test('set-builder LaTeX is not a Windows drive path, without rewriting scientific text', () => {
  const expression = String.raw`$L'\subseteq\operatorname{span}\{v_i:\|v_i\|\le C\beta\sqrt n\}$`;
  assert.doesNotThrow(() => assertPublicText(JSON.stringify({expression}), 'synthetic formula'));
  for (const value of [String.raw`C:\Users\research\private.txt`, String.raw`D:\work\private.txt`,
    String.raw`Artifact: C:\private\data.json`, '/tmp/private.json', '/home/research/private.json',
    '/data_600G/research/private.json', 'file:///C:/private.json', '.local/review.json', 'reports/private.md']) {
    assert.throws(() => assertPublicText(value, 'synthetic path'), /local artifact/);
    assert.throws(() => assertPublicText(JSON.stringify({value}), 'synthetic serialized path'), /local artifact/);
  }
});

test('complete rational-field degree notation is mathematical, while adjacent and math-wrapped paths remain private', () => {
  for (const expression of [
    String.raw`$d=[K:\mathbb Q]$.`,
    String.raw`$[K:\mathbb{Q}]=n$, $K=\mathbb Q(\zeta)$.`,
  ]) {
    assert.doesNotThrow(() => assertPublicText(expression, 'synthetic degree'));
    assert.doesNotThrow(() => assertPublicText(JSON.stringify({expression}), 'serialized synthetic degree'));
  }
  for (const expression of [
    String.raw`$[C:\Users\private.txt]$`,
    String.raw`$[C:\mathbb Q\private.txt]$`,
    String.raw`C:\mathbb Q`,
    String.raw`$[K:\mathbb Q]$ and C:\private\data.json`,
    String.raw`$[K:\mathbb Q]+D:\work\private.txt$`,
    String.raw`$[K:\mathbb Q]$ .local/private.json`,
    String.raw`$[K:\mathbb Q]$ /home/research/private.json`,
  ]) {
    assert.throws(() => assertPublicText(expression, 'synthetic path'), /local artifact/);
    assert.throws(() => assertPublicText(JSON.stringify({expression}), 'serialized synthetic path'), /local artifact/);
  }
});
