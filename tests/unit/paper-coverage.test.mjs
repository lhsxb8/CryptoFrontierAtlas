import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
const {identifiers, paperCoverage, updateReadme} = createRequire(import.meta.url)('../../lib/node/paper-coverage.cjs');

const source = (id, extra = {}) => ({id, publication: {kind: 'conference'}, ...extra});
const evidence = (...ids) => ({evidence: ids.map(source_id => ({source_id}))});
const result = (id, ...sources) => ({id, ...evidence(...sources)});
const entry = (id, source_id, record_id = null) => ({id, source_id, record_id});
const question = (id, ...citations) => ({id, source: {citations}});
const empty = () => ({sources: [], questions: [], symmetricResults: [], entries: [], problemResults: [],
  identities: {schema_version: 1, container_urls: [], same_work: [], non_papers: []}});
const counts = input => paperCoverage({...empty(), ...input});

test('paper identities normalize DOI, ePrint editions, mirrors and arXiv versions', () => {
  assert(identifiers({doi: 'https://doi.org/10.1000/EXAMPLE'}).includes('doi:10.1000/example'));
  assert(identifiers({url: 'https://link.springer.com/content/pdf/10.1000/EXAMPLE.pdf'}).includes('doi:10.1000/example'));
  for (const url of ['https://eprint.iacr.org/2017/078', 'https://eprint.iacr.asia/2017/78.pdf', 'https://eprint.iacr.org/archive/2017/078/123.pdf']) {
    assert(identifiers({url}).includes('eprint:2017/78'));
  }
  assert(identifiers({eprint: '2017/078', url: 'http://www.example.org/paper#page=2'}).includes('url:https://example.org/paper'));
  assert(!identifiers({label: 'version lead', eprint: '2017/078 (possible version)'}).includes('eprint:2017/78'));
  for (const url of ['https://arxiv.org/abs/2501.12345v2', 'https://arxiv.org/pdf/2501.12345v1.pdf']) {
    assert(identifiers({url}).includes('arxiv:2501.12345'));
  }
  assert(identifiers({url: 'https://arxiv.org/abs/quant-ph/9508027v2'}).includes('arxiv:quant-ph/9508027'));
  assert.throws(() => identifiers({url: 'file:///private/paper'}), /HTTP/);
  assert.throws(() => identifiers({url: 'https://secret@example.org/paper'}), /Credential/);
});

test('counts research works, not detailed points, compact points, source editions or category sums', () => {
  const coverage = counts({
    sources: [source('preprint', {eprint: '2025/001'}), source('published', {doi: '10.1000/one', eprint: '2025/1'}), source('other')],
    questions: [question('question-one', {doi: '10.1000/ONE'}), question('question-two', {url: 'https://eprint.iacr.org/2025/1.pdf'})],
    symmetricResults: [result('shared', 'preprint'), result('detail-only', 'published')],
    entries: [{...entry('shared', 'preprint', 'shared'), ...evidence('published')}, entry('compact-only', 'other')],
    problemResults: [result('problem', 'published')],
  });
  assert.deepEqual(coverage.areas.map(row => row.papers), [1, 2, 1, 0]);
  assert.deepEqual(coverage.areas.map(row => row.records), [2, 3, 1, 0]);
  assert.equal(coverage.total, 2);
});

test('proceedings containers and identical titles do not collapse distinct papers', () => {
  const input = empty();
  input.identities.container_urls = ['https://example.org/proceedings.pdf'];
  input.sources = ['a', 'b'].map(id => source(id, {title: 'A shared title', url: 'http://example.org/proceedings.pdf#page=3'}));
  input.symmetricResults = [result('configuration', 'a', 'b')];
  assert.equal(paperCoverage(input).total, 2);
});

test('reading-context references and shared definitions are not research-paper or result counts', () => {
  const q = question('synthetic-question', {doi: '10.1000/original'});
  const before = counts({questions: [q]});
  q.context = {concept_ids: ['synthetic-concept'], setup: [{id: 'synthetic-setup',
    references: [{url: 'https://doi.org/10.1000/background', label: 'Background only'}]}]};
  assert.deepEqual(counts({questions: [q]}), before);
});

test('curated edition joins and non-paper exclusions need known identities and reasons', () => {
  const input = empty();
  input.sources = [source('a'), source('b'), source('thesis'), source('standard', {publication: {kind: 'standard'}}), source('uncited')];
  input.symmetricResults = [result('configuration', 'a', 'b', 'thesis', 'standard')];
  input.identities.same_work = [{identifiers: ['source:a', 'source:b'], reason: 'Publisher and author edition.'}];
  input.identities.non_papers = [{identifier: 'source:thesis', reason: 'Doctoral thesis.'}];
  assert.equal(paperCoverage(input).total, 1);
  input.identities.same_work[0].identifiers.push('source:missing');
  assert.throws(() => paperCoverage(input), /Unknown work alias/);
  input.identities.same_work[0].identifiers.pop();
  input.identities.same_work[0].reason = '';
  assert.throws(() => paperCoverage(input), /evidence/);
});

test('fails closed on unregistered evidence and duplicate source IDs', () => {
  assert.throws(() => counts({symmetricResults: [result('r', 'missing')]}), /Unregistered evidence/);
  assert.throws(() => counts({entries: [entry('r', 'missing')]}), /Unregistered evidence/);
  assert.throws(() => counts({sources: [source('a'), source('a')]}), /Duplicate source/);
});

test('record counts preserve parameter assignments, historical records and per-area identity', () => {
  const coverage = counts({
    sources: [source('paper')],
    questions: [question('shared-id', {id: 'paper'})],
    symmetricResults: [result('shared-id', 'paper'), result('another-parameter', 'paper'), result('retained-historical', 'paper')],
    problemResults: [result('shared-id', 'paper')],
  });
  assert.deepEqual(coverage.areas.map(row => row.papers), [1, 1, 1, 0]);
  assert.deepEqual(coverage.areas.map(row => row.records), [1, 3, 1, 0]);
  assert.equal(coverage.total, 1);
});

test('paper exclusions do not discard published question or result records', () => {
  const coverage = counts({
    sources: [source('standard', {publication: {kind: 'standard'}})],
    questions: [question('q', {id: 'standard'})],
    symmetricResults: [result('r', 'standard')],
  });
  assert.deepEqual(coverage.areas.map(row => row.papers), [0, 0, 0, 0]);
  assert.deepEqual(coverage.areas.map(row => row.records), [1, 1, 0, 0]);
});

test('record counts reject missing IDs and duplicates within each representation', () => {
  for (const [field, record] of [['questions', question('q')], ['symmetricResults', result('r')],
    ['entries', entry('e', 'paper')], ['problemResults', result('p')]]) {
    const base = {sources: [source('paper')]};
    assert.throws(() => counts({...base, [field]: [{...record, id: undefined}]}), /Missing .* ID/);
    assert.throws(() => counts({...base, [field]: [{...record, id: ' '}]}), /Missing .* ID/);
    assert.throws(() => counts({...base, [field]: [record, record]}), /Duplicate .* ID/);
  }
});

test('compact references must identify an existing detail, and compact payloads cannot duplicate details', () => {
  const base = {sources: [source('paper')], symmetricResults: [result('detail', 'paper')]};
  for (const item of [entry('missing', 'paper', 'missing'), entry('different-id', 'paper', 'detail'),
    {...entry('detail', 'paper'), record_id: undefined}]) {
    assert.throws(() => counts({...base, entries: [item]}), /detail reference|duplicates detail/);
  }
  assert.throws(() => counts({...base, entries: [entry('detail', 'paper')]}), /duplicates detail/);
  assert.equal(counts({...base, entries: [entry('detail', 'paper', 'detail')]}).areas[1].records, 1);
});

test('README refresh is deterministic, bounded by unique ordered markers', () => {
  const input = 'Before\n<!-- paper-coverage:start -->\nold\n<!-- paper-coverage:end -->\nAfter';
  const output = updateReadme(input, counts({}));
  assert(output.startsWith('Before\n'));
  assert(output.endsWith('\nAfter'));
  assert(output.includes('| Area | Papers | Questions / Results |'));
  assert(output.includes('| Open Questions | 0 | 0 |'));
  assert.equal(updateReadme(output, counts({})), output);
  for (const invalid of ['', input + input, '<!-- paper-coverage:end --><!-- paper-coverage:start -->']) {
    assert.throws(() => updateReadme(invalid, counts({})), /marker/);
  }
});

test('README refresh catches result-count changes while paper counts remain the same', () => {
  const base = {sources: [source('paper')], symmetricResults: [result('r1', 'paper')]};
  const input = '<!-- paper-coverage:start -->\nold\n<!-- paper-coverage:end -->';
  const before = updateReadme(input, counts(base));
  const after = updateReadme(before, counts({...base, symmetricResults: [...base.symmetricResults, result('r2', 'paper')]}));
  assert(before.includes('| Symmetric Cryptanalysis | 1 | 1 |'));
  assert(after.includes('| Symmetric Cryptanalysis | 1 | 2 |'));
  assert.notEqual(after, before);
});
