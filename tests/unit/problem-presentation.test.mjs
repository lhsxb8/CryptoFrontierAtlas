import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {problemResultFixture, problemPresentationFixture} from '../helpers/problem-analysis-fixtures.mjs';

const require = createRequire(import.meta.url);
const {problemResultTitle} = require('../../lib/cryptanalysis/problem-results.cjs');
const bundle = await build({entryPoints: [fileURLToPath(new URL('../../src/features/cryptanalysis/ProblemResultCells.tsx', import.meta.url))],
  bundle: true, write: false, platform: 'node', format: 'cjs', packages: 'external', jsx: 'automatic'});
const compiled = {exports: {}};
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, compiled, compiled.exports);
const ui = compiled.exports;
const render = (component, record, props = {}) => renderToStaticMarkup(createElement(ui[component], {record, ...props}));

test('proved results have no theorem badge; substantive qualifications remain visible', () => {
  const r = problemResultFixture();
  assert.equal(render('ModelTags', r), '');
  r.setting.basis = 'conditional'; r.setting.memory_model = 'qram'; r.assessment.claim_status = 'source_conflict';
  const html = render('ModelTags', r);
  for (const label of ['Conditional', 'qRAM', 'Source Conflict']) assert(html.includes(label));
  assert(!html.includes('Theorem'));
  r.reduction = {}; r.setting.computation = 'quantum';
  assert(render('ModelTags', r).includes('Quantum Reduction'));
});

test('short titles are explicit annotations, not inferred by stripping scientific text', () => {
  const r = problemResultFixture();
  assert.equal(problemResultTitle(r), r.title);
  r.presentation = problemPresentationFixture();
  assert.equal(problemResultTitle(r), 'Synthetic Short Result');
  assert.equal(r.title, 'Synthetic Factoring Example');
  assert.equal(problemResultTitle(undefined), undefined);
});

test('a complexity summary keeps its condition, source expression, unit, qualifier and accounting visible', () => {
  const r = problemResultFixture(); r.presentation = problemPresentationFixture();
  const html = render('ProblemResourceValue', r, {dimension: 'time'});
  for (const value of ['Synthetic Time Summary', 'Only for the declared synthetic parameter choice.', 'synthetic-operations', 'Exact', 'Synthetic matched accounting', 'data-source-expression']) assert(html.includes(value), value);
  const without = problemResultFixture(); without.title = 'Synthetic Quasi-Polynomial Algorithm';
  assert.equal(render('ComplexitySummary', without), '', 'No complexity inference from a title or ID');
  assert(!render('ProblemResourceValue', r, {dimension: 'memory'}).includes('Synthetic Time Summary'));
});

test('resource columns retain space, qubits, per-call costs, unknowns and conflicts', () => {
  const r = problemResultFixture();
  r.resources.logical_qubits = {...r.resources.memory, unit: 'logical-qubits'};
  r.resources.quantum_calls = {...r.resources.time, unit: 'circuit-calls'};
  r.resources.gates_per_call = {...r.resources.time, unit: 'quantum-gates-per-call'};
  assert.deepEqual(ui.problemResourceKeys(r), ['time', 'quantum_calls', 'gates_per_call', 'logical_qubits', 'memory']);
  for (const [status, label] of [['not_reported', 'Not reported'], ['not_applicable', 'Not applicable'], ['conflict', 'Source conflict']]) {
    r.resources.memory = {status, reported: null, unit: null, log2: null, qualifier: 'unspecified', note: 'Synthetic status.'};
    assert(ui.problemResourceKeys(r).includes('memory'));
    assert(render('ProblemResourceValue', r, {dimension: 'memory'}).includes(label));
  }
});

test('benchmarks show their environment and outcome without inventing an overall success probability', () => {
  const r = problemResultFixture();
  r.result_kind = 'computation_record';
  r.experiment = {hardware: 'Synthetic two-device machine.', software: 'Synthetic software revision.', reported_outcome: 'Synthetic observed output.'};
  r.resources.wall_time = {...r.resources.time, unit: 'hours'};
  assert.equal(ui.problemResourceKeys(r)[0], 'wall_time');
  const scope = render('ProblemScope', r), outcome = render('ProblemGuarantee', r);
  assert(scope.includes(r.experiment.hardware)); assert(scope.includes(r.experiment.software));
  assert(outcome.includes(r.experiment.reported_outcome)); assert(outcome.includes('Source-Reported Outcome'));
  assert(!outcome.includes('hp-success'));
});

test('guarantees retain their event and conditions instead of substituting a proof badge', () => {
  const r = problemResultFixture(); r.presentation = problemPresentationFixture();
  const html = render('ProblemGuarantee', r);
  assert(html.includes('Complete Factorization')); assert(html.includes('Synthetic complete-factorization event.'));
  assert(html.includes('data-success-event="complete-factorization"'));
  assert(render('ProblemScope', r).includes('Synthetic fixed input size and model.'));
});
