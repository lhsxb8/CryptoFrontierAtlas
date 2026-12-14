'use strict';
const assert = require('node:assert/strict');
const STATES = new Set(['discovered', 'screened', 'extraction_in_progress', 'extracted', 'access_pending', 'excluded']);
const PENDING = new Set(['discovered', 'screened', 'extraction_in_progress', 'access_pending']);
const year = p => p.event_year ?? p.year;

// Compare within a track: volumes from different journals are not comparable.
function compareLiteratureOrder(a, b) {
  return year(b) - year(a)
    || a.venue.localeCompare(b.venue)
    || (b.volume ?? 0) - (a.volume ?? 0) || (b.issue ?? 0) - (a.issue ?? 0)
    || (b.publication_date ?? '').localeCompare(a.publication_date ?? '')
    || (a.sequence ?? 0) - (b.sequence ?? 0)
    || a.id.localeCompare(b.id);
}

function validateLiteratureQueue(queue) {
  assert.equal(queue.schema_version, 1, 'Unsupported literature queue');
  assert(/^\d{4}-\d{2}-\d{2}$/.test(queue.cutoff_date), 'Dated search cutoff required');
  const tracks = new Map(queue.tracks.map(track => [track.id, track.collection ?? 'analyses']));
  assert.equal(tracks.size, queue.tracks.length, 'Duplicate literature track');
  for (const collection of tracks.values()) assert(['analyses', 'questions'].includes(collection), 'Unknown track collection');
  const ids = new Set();
  for (const paper of queue.papers) {
    assert(!ids.has(paper.id), 'Duplicate queue paper: ' + paper.id); ids.add(paper.id);
    assert(tracks.has(paper.track), 'Unknown literature track');
    assert(Number.isInteger(paper.year) && paper.year >= 1900 && paper.year <= Number(queue.cutoff_date.slice(0, 4)), 'Invalid publication year');
    for (const key of ['event_year', 'volume', 'issue', 'sequence']) if (paper[key] != null) assert(Number.isInteger(paper[key]) && paper[key] > 0, 'Invalid ' + key);
    assert(STATES.has(paper.status), 'Invalid extraction status');
    assert(['not_started', 'in_progress', 'complete'].includes(paper.audit_status), 'Separate audit status required');
    assert(['not_attempted', 'partial', 'reproduced'].includes(paper.reproduction_status), 'Separate reproduction status required');
    assert(paper.title?.trim() && paper.venue?.trim() && paper.next_action?.trim(), 'Queue paper needs bibliographic context and disposition');
    const url = new URL(paper.url);
    assert(['https:', 'http:'].includes(url.protocol) && !url.username && !url.password, 'Unsafe paper URL');
    if (paper.publication_date) assert(/^\d{4}-\d{2}-\d{2}$/.test(paper.publication_date) && paper.publication_date <= queue.cutoff_date, 'Publication after cutoff');
    if (paper.status === 'extracted') {
      const field = tracks.get(paper.track) === 'questions' ? 'question_ids' : 'result_ids';
      const accepted = paper[field];
      assert(typeof paper.source_id === 'string' && paper.source_id.trim(), 'Extracted paper requires a source ID');
      assert(Array.isArray(accepted) && accepted.length && accepted.every(id => typeof id === 'string' && id.trim())
        && new Set(accepted).size === accepted.length, 'Extracted paper requires unique ' + field);
    }
    if (paper.status === 'excluded') assert(paper.reason?.trim(), 'Exclusion needs a scoped reason');
  }
  return queue;
}

function nextPapers(queue, track, limit = 5) {
  validateLiteratureQueue(queue);
  assert(queue.tracks.some(t => t.id === track), 'Unknown literature track');
  assert(Number.isInteger(limit) && limit > 0, 'Invalid batch size');
  return queue.papers.filter(p => p.track === track && PENDING.has(p.status)).sort(compareLiteratureOrder).slice(0, limit);
}
module.exports = {compareLiteratureOrder, validateLiteratureQueue, nextPapers};
