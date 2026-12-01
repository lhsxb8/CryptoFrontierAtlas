import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {mkdtempSync, rmSync, readFileSync, writeFileSync, renameSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {writePublicationFixture} from '../helpers/publication-fixtures.mjs';

const require = createRequire(import.meta.url);
const {researchTags, researchAnnotationErrors} = require('../../lib/cryptanalysis/research-tags.cjs');
const {validateDataset} = require('../../lib/node/cryptanalysis/check-data.cjs');
const {exportPublishedDataset, validatePublishedDataset} = require('../../lib/node/cryptanalysis/published.cjs');
const {createPublicationPolicy} = require('../../lib/node/cryptanalysis/publication-policy.cjs');
const revision = 'c'.repeat(40), artifact = `https://example.invalid/proofs/${revision}/statement.lean`;
const proof = ids => ({system: 'Lean 4', repository_url: artifact, revision, evidence_url: artifact,
  verification: 'author_reported', coverage: 'component', scope: 'Synthetic component, not the whole attack.',
  declarations: ['Synthetic.component'], result_ids: ids, limitations: ['Not independently replayed.']});
const json = value => JSON.stringify(value, null, 2) + '\n';
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const edit = (file, fn) => {const value = read(file); fn(value); writeFileSync(file, json(value));};

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'atlas-research-tags-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const f = writePublicationFixture(root);
  f.source.ai_assistance = {systems: ['Synthetic AI'], scope: 'Synthetic source disclosure.', evidence_url: 'https://example.invalid/disclosure'};
  f.source.formal_verification = [proof([f.record.id])];
  f.write('sources.json', [f.source]);
  return {...f, root, output: join(root, 'data/cryptanalysis-public')};
}

test('tags use explicit source evidence and never propagate a component proof to other points', () => {
  const source = {publication: {kind: 'preprint'}, formal_verification: [proof(['point-a'])]};
  assert.deepEqual(researchTags([source], ['point-a']).map(t => t.label), ['Preprint', 'Lean · Partial']);
  assert.deepEqual(researchTags([source], ['point-b']).map(t => t.label), ['Preprint']);
  assert.deepEqual(researchTags([source], ['point-a', 'point-b']).map(t => t.label), ['Preprint']);
  assert.deepEqual(researchTags([source], []).map(t => t.label), ['Preprint']);
  assert.match(researchTags([source])[1].description, /not independently replayed/);
  source.publication.kind = 'conference'; source.url = 'https://eprint.iacr.org/2026/1';
  assert.deepEqual(researchTags([source], ['point-b']), [], 'An author PDF/ePrint URL does not override publication association');
  source.ai_assistance = {systems: ['Synthetic AI'], scope: 'Explicit disclosure.'};
  assert.equal(researchTags([source], ['point-b'])[0].label, 'AI');
  source.formal_verification[0].coverage = 'main_result';
  assert.equal(researchTags([source], ['point-a']).at(-1).label, 'Lean');
});

test('formal mappings require exact result citations and revision-pinned path segments', () => {
  const source = {id: 'synthetic-source', formal_verification: [proof(['point'])]};
  const records = [{id: 'point', evidence: [{source_id: source.id}]}];
  assert.deepEqual(researchAnnotationErrors([source], records), []);
  for (const url of [`https://example.invalid/main?revision=${revision}`, `https://example.invalid/x${revision}`, `https://user:secret@example.invalid/${revision}`]) {
    const next = structuredClone(source); next.formal_verification[0].repository_url = url;
    assert(researchAnnotationErrors([next], records).length);
  }
  assert(researchAnnotationErrors([source], []).length);
  assert(researchAnnotationErrors([source], [{id: 'point', evidence: [{source_id: 'unrelated'}]}]).length);
});

test('research provenance round-trips through export and validates without the raw corpus', t => {
  const f = fixture(t);
  assert.doesNotThrow(() => validateDataset(f.root));
  exportPublishedDataset(f.root);
  renameSync(f.directory, join(f.root, 'research-unavailable'));
  const {data} = validatePublishedDataset(f.root);
  assert.deepEqual(data.sources[0].formal_verification, f.source.formal_verification);
  assert.deepEqual(data.sources[0].ai_assistance, f.source.ai_assistance);
  assert.equal(researchTags(data.sources, [f.record.id]).at(-1).label, 'Lean · Partial');
});

test('a rehashed public snapshot cannot smuggle false proof-to-result claims', t => {
  const f = fixture(t); exportPublishedDataset(f.root);
  edit(join(f.output, 'sources.json'), sources => {sources[0].formal_verification[0].result_ids = ['absent-result'];});
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  edit(join(f.output, 'publication.json'), p => {
    p.files['sources.json'] = hash(readFileSync(join(f.output, 'sources.json')));
    p.data_sha256 = hash(json(p.files));
  });
  assert.throws(() => validatePublishedDataset(f.root), /Invalid research provenance/);
});

test('new unused nested provenance fields need independent publication permission', t => {
  const f = fixture(t); exportPublishedDataset(f.root);
  edit(join(f.root, 'schemas/cryptanalysis/source.schema.json'), s => {
    s.properties.formal_verification.items.properties.private_review = {type: 'string'};
  });
  assert.doesNotThrow(() => validateDataset(f.root));
  assert.throws(() => createPublicationPolicy(f.root), /private_review: unclassified/);
  assert.throws(() => exportPublishedDataset(f.root), /private_review: unclassified/);
  assert.throws(() => validatePublishedDataset(f.root), /private_review: unclassified/);
});
