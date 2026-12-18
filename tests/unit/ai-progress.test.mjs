import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {loadAIProgress} from '../../lib/node/cryptanalysis/ai-progress.cjs';
import {filterProgress, groupByDate, prepareProgress, previewGroups} from '../../src/features/ai-progress/model.ts';
import {writePublicationFixture} from '../helpers/publication-fixtures.mjs';

const source = {
  id: 'synthetic-paper', title: 'Synthetic hash study', authors: ['Test Author'],
  publication: {kind: 'conference', url: 'https://example.invalid/study'},
  ai_assistance: {systems: ['Example Model']},
};
const linked = {
  id: 'synthetic-hash', source_id: source.id, date: '2024-02-29', summary: 'A synthetic result.',
  domains: ['symmetric'], tools: ['Example'], topics: ['Hashes'],
};
const standalone = {
  id: 'synthetic-application', date: '2024-02-29', summary: 'A different synthetic result.',
  domains: ['applications', 'asymmetric'], tools: ['Test AI'], topics: ['FHE'],
  paper: {title: 'Synthetic encryption', authors: ['Test Author'], url: 'https://example.invalid/fhe', status: 'preprint'},
};

test('timeline resolves bibliographies and groups equal dates without assigning missing days', () => {
  const items = prepareProgress([
    {...linked, id: 'year', date: '2024'}, linked, {...linked, id: 'month', date: '2024-02'}, standalone,
  ], [source]);
  assert.equal(items[0].paper.title, source.title);
  assert.equal(items[0].paper.status, 'published');
  assert.equal(items[1].paper.status, 'preprint');
  assert.equal(prepareProgress([linked], [{...source, publication: {...source.publication, kind: 'submission'}}])[0].paper.status, 'preprint');
  assert.deepEqual(groupByDate(items).map(([date, group]) => [date, group.map(item => item.id)]), [
    ['2024-02-29', [linked.id, standalone.id]], ['2024-02', ['month']], ['2024', ['year']],
  ]);
  assert.deepEqual(groupByDate(items, 7).map(([date, group]) => [date, group.length]), [['2024-02', 3], ['2024', 1]]);
});

test('home overflow points to the next paper on the same date, excluding earlier days', () => {
  const items = prepareProgress([linked, standalone, {...linked, id: 'third'}, {...linked, id: 'earlier', date: '2024-02-26'}], [source]);
  const [preview] = previewGroups(items);
  assert.deepEqual(preview.papers, items.slice(0, 2));
  assert.deepEqual(preview.more.map(item => item.id), ['third']);
  assert.equal(previewGroups(items.slice(2)).length, 2);
  assert.deepEqual(previewGroups([]), []);
});

test('timeline combines facets, matches multiple tools or areas and searches paper metadata', () => {
  const items = prepareProgress([linked, standalone], [source]);
  const ids = query => filterProgress(items, new URLSearchParams(query)).map(item => item.id);
  assert.deepEqual(ids('area=symmetric&area=applications&tool=Example&tool=Test+AI'), [linked.id, standalone.id]);
  assert.deepEqual(ids('area=asymmetric&topic=FHE&status=preprint'), [standalone.id]);
  assert.deepEqual(ids('q=model+AUTHOR&linked=1'), [linked.id]);
  assert.deepEqual(ids('tool=Test+AI&linked=1'), []);
  assert.deepEqual(ids('q=example.invalid&status=published'), [linked.id]);
});

test('the public timeline requires unique papers, real dates, explicit references and approved fields', t => {
  const root = mkdtempSync(join(tmpdir(), 'atlas-timeline-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  writePublicationFixture(root);
  function load(items, sources = [source]) {
    writeFileSync(join(root, 'data/ai-progress.json'), JSON.stringify(items));
    return loadAIProgress(root, sources);
  }
  assert.deepEqual(load([linked, standalone]), [linked, standalone]);
  assert.throws(() => load([linked, linked]), /Duplicate AI Progress ID/);
  assert.throws(() => load([linked, {...standalone, paper: {...standalone.paper, url: source.publication.url + '#abstract'}}]), /duplicate AI Progress paper/);
  assert.throws(() => load([linked], []), /missing analysis source/);
  assert.throws(() => load([linked], [{...source, ai_assistance: undefined}]), /AI disclosure/);
  assert.throws(() => load([{...linked, date: '2023-02-29'}]), /calendar date/);
  for (const extra of [{date: '2024-13'}, {source_id: source.id}, {summary: 'a\nb'}, {tools: ['A', 'A']},
    {paper: {...standalone.paper, status: 'accepted'}}, {paper: {...standalone.paper, private_note: 'test'}},
    {paper: {...standalone.paper, url: 'javascript:void(0)'}}]) {
    assert.throws(() => load([{...standalone, ...extra}]), /Invalid AI Progress entry/);
  }
});
