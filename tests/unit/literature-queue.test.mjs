import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
const {nextPapers, validateLiteratureQueue} = createRequire(import.meta.url)('../../lib/node/literature-queue.cjs');
const paper = (id, year, issue, extra = {}) => ({id, year, issue, title: id, venue: 'Test Journal', track: 'test',
  url: 'https://example.invalid/' + id, status: 'discovered', audit_status: 'not_started',
  reproduction_status: 'not_attempted', next_action: 'Inspect primary evidence.', ...extra});
const queue = papers => ({schema_version: 1, cutoff_date: '2026-11-29', tracks: [{id: 'test'}], papers});
test('collection is newest-year and newest-issue first, independently of audit completion', () => {
  const data = queue([paper('old', 2025, 4), paper('first', 2026, 1), paper('new', 2026, 3),
    paper('accepted', 2026, 2, {status: 'extracted', source_id: 'synthetic', result_ids: ['synthetic-result']})]);
  assert.deepEqual(nextPapers(data, 'test').map(p => p.id), ['new', 'first', 'old']);
  assert.equal(data.papers[3].audit_status, 'not_started');
});
test('conference event years stay separate from proceedings publication years', () => {
  const data = queue([paper('proceedings', 2026, null, {event_year: 2025, venue: 'Test Conference'}), paper('journal', 2026, 1)]);
  assert.equal(nextPapers(data, 'test')[0].id, 'journal');
  assert.equal(data.papers[0].year, 2026);
});
test('questions and analyses share scheduling while retaining their own accepted IDs', () => {
  const data = queue([paper('accepted', 2026, 2, {status: 'extracted', source_id: 'synthetic', question_ids: ['q-one']}),
    paper('pending', 2026, 1)]);
  assert.throws(() => validateLiteratureQueue(data), /result_ids/);
  data.tracks[0].collection = 'questions';
  assert.deepEqual(nextPapers(data, 'test').map(item => item.id), ['pending']);
  assert.equal(data.papers[0].audit_status, 'not_started');
  assert.equal(data.papers[0].reproduction_status, 'not_attempted');
  data.papers[0].result_ids = ['synthetic-result'];
  for (const invalid of [undefined, [], 'q-one', [' '], ['q-one', 'q-one']]) {
    data.papers[0].question_ids = invalid;
    assert.throws(() => validateLiteratureQueue(data), /question_ids/);
  }
});
test('duplicate entries, invented completion and future publication dates fail validation', () => {
  const p = paper('one', 2026, 1);
  for (const data of [queue([p, p]), queue([{...p, status: 'extracted'}]), queue([{...p, status: 'excluded'}]),
    queue([{...p, publication_date: '2026-12-01'}]), queue([{...p, track: 'missing'}]), queue([{...p, issue: -1}])]) {
    assert.throws(() => validateLiteratureQueue(data));
  }
});
