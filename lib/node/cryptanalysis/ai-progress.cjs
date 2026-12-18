'use strict';

const assert = require('node:assert/strict');
const {readFileSync, lstatSync} = require('node:fs');
const {join} = require('node:path');
const Ajv = require('ajv/dist/2020.js').default;
const addFormats = require('ajv-formats');
const {createPublicationPolicy} = require('./publication-policy.cjs');

// The public timeline can cite a paper before a full analysis is available.
function loadAIProgress(root, sources) {
  const file = join(root, 'data/ai-progress.json');
  assert(lstatSync(file).isFile(), 'AI Progress requires a regular data file');
  const entries = JSON.parse(readFileSync(file, 'utf8'));
  assert(Array.isArray(entries), 'AI Progress requires a list of papers');
  const ajv = new Ajv({strict: true, strictRequired: false});
  addFormats(ajv);
  const validate = ajv.compile(JSON.parse(readFileSync(join(root, 'schemas/cryptanalysis/ai-progress.schema.json'), 'utf8')));
  const policy = createPublicationPolicy(root);
  const byId = new Map(sources.map(source => [source.id, source]));
  const ids = new Set(), urls = new Set();
  for (const item of entries) {
    assert(validate(item), 'Invalid AI Progress entry: ' + ajv.errorsText(validate.errors));
    policy.assertPublic('ai-progress', item);
    const {id, date, source_id, paper} = item;
    assert(!ids.has(id), 'Duplicate AI Progress ID: ' + id);
    ids.add(id);
    if (date.length === 10) assert(ajv.validate({type: 'string', format: 'date'}, date), id + ': invalid calendar date');
    const source = byId.get(source_id);
    if (source_id) assert(source?.ai_assistance, id + ': missing analysis source or AI disclosure');
    const url = new URL(source ? source.publication.url : paper.url);
    assert(url.protocol === 'https:' && !url.username && !url.password, id + ': invalid paper URL');
    url.hash = '';
    assert(!urls.has(url.href), id + ': duplicate AI Progress paper');
    urls.add(url.href);
  }
  return entries;
}

module.exports = {loadAIProgress};
