import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, writeFileSync, rmSync, renameSync, readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {build} from 'esbuild';
import {writeProblemFixture, problemResultFixture, problemPresentationFixture} from '../helpers/problem-analysis-fixtures.mjs';
import {resultFixture} from '../helpers/result-model-fixtures.mjs';

const require = createRequire(import.meta.url), root = resolve('.');
const {problemContract} = require('../../lib/node/cryptanalysis/problem-contract.cjs');
const {problemResultErrors, sectionFor} = require('../../lib/cryptanalysis/problem-results.cjs');
const {comparability, compareReportedCosts} = require('../../lib/cryptanalysis/compare.cjs');
const {validateDataset} = require('../../lib/node/cryptanalysis/check-data.cjs');
const {createPublicationPolicy} = require('../../lib/node/cryptanalysis/publication-policy.cjs');
const {exportPublishedDataset, validatePublishedDataset, checkExport} = require('../../lib/node/cryptanalysis/published.cjs');
const {loadDataset} = require('../../lib/node/cryptanalysis/dataset.cjs');
const Ajv = require('ajv/dist/2020'), ajv = new Ajv({strict: true, allowUnionTypes: true});
require('ajv-formats')(ajv); ajv.addKeyword('x-atlas-key-domain');
const valid = ajv.compile(problemContract(root, 'problem-result'));
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const json = v => JSON.stringify(v, null, 2) + '\n';
const edit = (file, fn) => {const v = read(file); fn(v); writeFileSync(file, json(v));};
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'atlas-problem-analysis-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  return {root, output: join(root, 'data/cryptanalysis-public'), ...writeProblemFixture(root)};
}

test('hard-problem results reuse resource, success and evidence contracts without cipher fields', () => {
  const r = problemResultFixture();
  assert(valid(r), ajv.errorsText(valid.errors)); assert.deepEqual(problemResultErrors(r), []);
  for (const mutate of [r => {r.target.rounds = 10;}, r => {r.setting.query_model = 'Q2';}, r => {r.target.problem_id = 'aes';},
    r => {r.resources.time.status = 'not_reported';}, r => {r.success.value = 1.1;}, r => {r.target.internal_note = 'Unapproved';}]) {
    const next = structuredClone(r); mutate(next); assert.equal(valid(next), false);
  }
});

test('disjunctive goals, oracle access, experiments and input-density success stay distinct', () => {
  for (const mutate of [r => {r.result_kind = 'supporting_result';}, r => {r.goal = 'large_order_or_factor';},
    r => {r.setting.model = 'oracle_assisted';}, r => {r.setting.computation = 'quantum';},
    r => {r.result_kind = 'computation_record';}, r => {r.target.input_class = 'almost_all_integers';},
    r => {r.success.review.status = 'pending';}, r => {r.target.parameters.push(r.target.parameters[0]);},
    r => {r.assessment.claim_status = 'author_reported'; r.resources.time.status = 'conflict';}]) {
    const r = problemResultFixture(); mutate(r); assert(problemResultErrors(r).length > 0);
  }
  const a = problemResultFixture(), q = structuredClone(a), c = structuredClone(a);
  q.setting.computation = 'quantum'; q.setting.model = 'quantum'; c.result_kind = 'computation_record';
  assert.deepEqual([a, q, c].map(sectionFor), ['classical', 'quantum', 'records']);
});

test('shared comparator dispatches by target and retains every resource and parameter coordinate', () => {
  const a = problemResultFixture(), b = problemResultFixture('synthetic-second-point'); b.resources.time.log2 = 11;
  assert.equal(compareReportedCosts(a, b).relation, 'a_dominates_reported_costs');
  assert.equal(compareReportedCosts(a, resultFixture()).relation, 'incomparable');
  for (const mutate of [b => {b.target.parameters[0].value = 'n';}, b => {b.target.input_class = 'balanced_semiprime';},
    b => {b.setting.assumptions.push('Different assumption.');}, b => {b.resources.time.unit = 'GPU-hours';},
    b => {b.resources.time.qualifier = 'lower_bound';}, b => {b.resources.energy = {...b.resources.time, unit: 'kWh'};},
    b => {b.resources.memory.log2 = null;}, b => {b.success.value = null; b.success.expression = '1-o(1)';}]) {
    const next = structuredClone(b); mutate(next); assert.equal(comparability(a, next).comparable, false);
  }
});

test('Node and bundled-browser comparison give identical hard-problem decisions', async () => {
  const bundle = await build({entryPoints: [join(root, 'lib/cryptanalysis/compare.cjs')], bundle: true, write: false, platform: 'browser', format: 'esm'});
  const browser = (await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'))).default;
  const a = problemResultFixture(), b = structuredClone(a); b.target.parameters[0].value = 'n';
  assert.deepEqual(browser.compareReportedCosts(a, b), compareReportedCosts(a, b));
});

function latticeFixture() {
  const r = problemResultFixture('synthetic-lattice-reduction');
  r.schema_version = 2; r.goal = 'hardness_reduction'; r.result_kind = 'reduction';
  r.target = {kind: 'hard_problem', problem_id: 'lwe', input_class: 'lwe_distribution', description: 'Synthetic LWE oracle target.', parameters: r.target.parameters};
  r.setting.model = 'oracle_assisted'; r.setting.input_access = 'public_samples'; r.setting.auxiliary_information = ['Synthetic qualifying solver.'];
  r.reduction = {from: {problem_id: 'sivp', variant: 'Synthetic search problem', parameters: 'Synthetic rank n.'},
    to: {problem_id: 'lwe', variant: 'Synthetic decision oracle', parameters: 'Synthetic parameters.'},
    oracle_model: 'Synthetic oracle queries.', guarantee: 'Synthetic reduction guarantee.'};
  r.evidence[0].fields.push('/reduction');
  return r;
}

test('lattice v2 reductions preserve direction, solver access and independent algorithm sections', () => {
  const r = latticeFixture();
  assert(valid(r), ajv.errorsText(valid.errors)); assert.deepEqual(problemResultErrors(r), []);
  assert.equal(sectionFor(r), 'reductions');
  assert.equal(compareReportedCosts(r, structuredClone(r)).relation, 'incomparable');
  for (const mutate of [r => {r.schema_version = 1;}, r => {r.target.modulus_bits = 32;},
    r => {r.reduction.to.problem_id = 'sis';}, r => {r.reduction.from.problem_id = 'unknown';},
    r => {delete r.reduction;}, r => {r.goal = 'recover_lwe_secret';},
    r => {r.setting.model = 'randomized';}, r => {r.setting.auxiliary_information = [];},
    r => {r.setting.input_access = 'public_integer';}]) {
    const next = structuredClone(r); mutate(next); assert(problemResultErrors(next).length, JSON.stringify(next));
  }
  const algorithm = structuredClone(r); delete algorithm.reduction;
  algorithm.result_kind = 'algorithm'; algorithm.goal = 'recover_lwe_secret';
  algorithm.setting.computation = 'quantum'; algorithm.setting.model = 'quantum';
  assert.deepEqual(problemResultErrors(algorithm), []); assert.equal(sectionFor(algorithm), 'quantum');
  assert.equal(compareReportedCosts(r, algorithm).relation, 'incomparable');
});

test('directed reductions export once, preserve endpoint evidence and reject undefined endpoints', t => {
  const f = fixture(t), r = latticeFixture(), catalog = structuredClone(f.problemCatalog);
  edit(join(f.root, 'data/primitives/catalog.json'), p => {p.hard_problems.push({id: 'lwe'}, {id: 'sivp'});});
  catalog.problem_id = 'lwe'; catalog.records = [r.id]; catalog.families = []; catalog.standalone_result_ids = [r.id];
  catalog.ingestion_batches[0].id = 'synthetic-lattice-batch'; catalog.ingestion_batches[0].new_records = [r.id];
  catalog.ingestion_batches[0].provenance_receipt = 'provenance/reviews/synthetic-lattice-batch.json';
  const receipt = read(join(f.directory, f.problemCatalog.ingestion_batches[0].provenance_receipt));
  receipt.batch_id = 'synthetic-lattice-batch'; receipt.decisions[0].result_ids = [r.id];
  f.write(catalog.ingestion_batches[0].provenance_receipt, receipt);
  f.write(`problem-results/${r.id}.json`, r); f.write('problem-analyses/lwe.json', catalog);
  exportPublishedDataset(f.root);
  const data = validatePublishedDataset(f.root).data;
  assert.equal(data.problemAnalyses.flatMap(c => c.results).filter(p => p.id === r.id).length, 1);
  assert.deepEqual(data.problemAnalyses.find(c => c.problem_id === 'lwe').results[0].reduction, r.reduction);
  const bad = structuredClone(r); bad.reduction.from.problem_id = 'bdd'; f.write(`problem-results/${r.id}.json`, bad);
  assert.throws(() => validateDataset(f.root), /Unknown reduction endpoint/);
  bad.reduction.from.problem_id = 'sivp'; bad.evidence[0].fields = bad.evidence[0].fields.filter(p => p !== '/reduction');
  f.write(`problem-results/${r.id}.json`, bad);
  assert.throws(() => validateDataset(f.root), /missing directed reduction evidence/);
});

test('problem records, family parameters, provenance and counts round-trip without the private corpus', t => {
  const f = fixture(t); assert.equal(validateDataset(f.root).problemAnalyses[0].results.length, 1);
  const summary = exportPublishedDataset(f.root);
  assert.equal(summary.problem_records, 1); assert.equal(summary.hard_problems, 1);
  const publicCatalog = read(join(f.output, 'problem-analyses/integer-factorization.json'));
  assert.equal(publicCatalog.ingestion_batches, undefined);
  assert.equal(readdirSync(join(f.root, '.local/publication')).length, 0, 'Successful exports leave no rollback snapshots');
  checkExport(f.root);
  renameSync(f.directory, join(f.root, 'research-not-available'));
  const data = loadDataset(f.root, 'public');
  assert.deepEqual(data.problemAnalyses[0].results[0], f.problemRecord);
  assert.equal(data.results.length, 1, 'Existing symmetric results retain their own target model');
});

test('bad targets, family assignments, source links and missing receipt decisions fail scientific validation', t => {
  const f = fixture(t);
  for (const mutate of [c => {c.records.push('missing-result');}, c => {c.families[0].points[0].values.n = 33;},
    c => {c.standalone_result_ids.push(f.problemRecord.id);}, c => {c.ingestion_batches = [];},
    c => {c.coverage.source_ids = [];}, c => {c.reviewed_on = '2026-11-01';}]) {
    const next = structuredClone(f.problemCatalog); mutate(next); f.write('problem-analyses/integer-factorization.json', next);
    assert.throws(() => validateDataset(f.root));
  }
  f.write('problem-analyses/integer-factorization.json', f.problemCatalog);
  const receiptFile = join(f.directory, f.problemCatalog.ingestion_batches[0].provenance_receipt);
  edit(receiptFile, r => {r.decisions[0].result_ids = [];});
  assert.throws(() => validateDataset(f.root), /missing from receipt decisions/);
});

test('new unused nested problem fields need explicit publication classification', t => {
  const f = fixture(t), schema = join(f.root, 'schemas/cryptanalysis/problem-result.schema.json');
  exportPublishedDataset(f.root);
  edit(schema, s => {s.properties.target.properties.curator_note = {type: 'string'};});
  assert.doesNotThrow(() => validateDataset(f.root));
  assert.throws(() => createPublicationPolicy(f.root), /curator_note: unclassified/);
  assert.throws(() => exportPublishedDataset(f.root), /curator_note: unclassified/);
  assert.throws(() => validatePublishedDataset(f.root), /curator_note: unclassified/);
  const policy = join(f.root, 'schemas/cryptanalysis/publication-fields.json');
  edit(policy, p => {p.documents['problem-result'].internal.push('/target/curator_note');});
  f.problemRecord.target.curator_note = 'Synthetic internal research discussion';
  f.write(`problem-results/${f.problemRecord.id}.json`, f.problemRecord);
  exportPublishedDataset(f.root);
  assert.equal(validatePublishedDataset(f.root).data.problemAnalyses[0].results[0].target.curator_note, undefined);
  const name = `problem-results/${f.problemRecord.id}.json`, hash = s => createHash('sha256').update(s).digest('hex');
  edit(join(f.output, name), r => {r.target.curator_note = 'Synthetic internal research discussion';});
  edit(join(f.output, 'publication.json'), p => {p.files[name] = hash(readFileSync(join(f.output, name))); p.data_sha256 = hash(json(p.files));});
  assert.throws(() => validatePublishedDataset(f.root), /internal field in public data/);
});

test('problem presentation requires scoped evidence and a qualified reported time summary', () => {
  const r = problemResultFixture(); r.presentation = problemPresentationFixture();
  assert(valid(r), ajv.errorsText(valid.errors)); assert.deepEqual(problemResultErrors(r), []);
  for (const mutate of [p => {delete p.evidence;}, p => {p.evidence = [];}, p => {p.conditions = [];},
    p => {delete p.time_summary.condition;}, p => {p.time_summary.automatic_ranking = true;}]) {
    const next = structuredClone(r); mutate(next.presentation); assert.equal(valid(next), false);
  }
  const bad = structuredClone(r); bad.presentation.evidence[0].source_id = 'unrelated-source';
  assert(problemResultErrors(bad).some(e => /Presentation evidence/.test(e)));
  bad.presentation = structuredClone(r.presentation); bad.resources.time.status = 'not_reported';
  assert(problemResultErrors(bad).some(e => /time summary/.test(e)));
  assert.deepEqual(compareReportedCosts(r, problemResultFixture()), compareReportedCosts(problemResultFixture(), problemResultFixture()), 'Editorial annotations cannot change comparison semantics');
});

test('presentation round-trips independently without changing scientific fields', t => {
  const f = fixture(t); f.problemRecord.presentation = problemPresentationFixture();
  f.write(`problem-results/${f.problemRecord.id}.json`, f.problemRecord);
  exportPublishedDataset(f.root); checkExport(f.root);
  renameSync(f.directory, join(f.root, 'research-unavailable'));
  const r = validatePublishedDataset(f.root).data.problemAnalyses[0].results[0];
  assert.deepEqual(r.presentation, f.problemRecord.presentation);
  delete r.presentation;
  assert.deepEqual(r, problemResultFixture());
});

test('nested presentation additions need publication permission even when unused', t => {
  const f = fixture(t), schema = join(f.root, 'schemas/cryptanalysis/problem-result.schema.json');
  exportPublishedDataset(f.root);
  edit(schema, s => {s.properties.presentation.properties.time_summary.properties.private_note = {type: 'string'};});
  assert.doesNotThrow(() => validateDataset(f.root));
  assert.throws(() => createPublicationPolicy(f.root), /private_note: unclassified/);
  assert.throws(() => exportPublishedDataset(f.root), /private_note: unclassified/);
  assert.throws(() => validatePublishedDataset(f.root), /private_note: unclassified/);
  edit(join(f.root, 'schemas/cryptanalysis/publication-fields.json'), p => {p.documents['problem-result'].internal.push('/presentation/time_summary/private_note');});
  f.problemRecord.presentation = problemPresentationFixture();
  f.problemRecord.presentation.time_summary.private_note = 'Synthetic private planning';
  f.write(`problem-results/${f.problemRecord.id}.json`, f.problemRecord);
  exportPublishedDataset(f.root);
  assert.equal(validatePublishedDataset(f.root).data.problemAnalyses[0].results[0].presentation.time_summary.private_note, undefined);
  const name = `problem-results/${f.problemRecord.id}.json`, hash = bytes => createHash('sha256').update(bytes).digest('hex');
  edit(join(f.output, name), r => {r.presentation.time_summary.private_note = 'Synthetic private planning';});
  edit(join(f.output, 'publication.json'), p => {p.files[name] = hash(readFileSync(join(f.output, name))); p.data_sha256 = hash(json(p.files));});
  assert.throws(() => validatePublishedDataset(f.root), /internal field in public data/);
});

test('public presentation evidence cannot cite an unrelated source after integrity receipts are recomputed', t => {
  const f = fixture(t); f.problemRecord.presentation = problemPresentationFixture();
  f.write(`problem-results/${f.problemRecord.id}.json`, f.problemRecord); exportPublishedDataset(f.root);
  const name = `problem-results/${f.problemRecord.id}.json`, hash = bytes => createHash('sha256').update(bytes).digest('hex');
  edit(join(f.output, name), r => {r.presentation.evidence[0].source_id = 'unrelated-source';});
  edit(join(f.output, 'publication.json'), p => {p.files[name] = hash(readFileSync(join(f.output, name))); p.data_sha256 = hash(json(p.files));});
  assert.throws(() => validatePublishedDataset(f.root), /invalid problem semantics/);
});
