'use strict';

const assert = require('node:assert/strict');
const {existsSync, readFileSync, readdirSync, lstatSync} = require('node:fs');
const {join} = require('node:path');
const Ajv2020 = require('ajv/dist/2020.js').default;
const addFormats = require('ajv-formats');
const {questionContextContracts, createPublicationPolicy} = require('./cryptanalysis/publication-policy.cjs');

/** Reading aids are public authored data, not evidence of a new result or review. */
function loadQuestionContext(root) {
  const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
  const schema = read('schemas/questions/context.schema.json');
  const ajv = new Ajv2020({allErrors: true, strict: true, strictRequired: false});
  addFormats(ajv);
  ajv.addSchema(schema);
  const validateContext = ajv.getSchema(schema.$id);
  const validateConcept = ajv.compile({$ref: schema.$id + '#/$defs/block'});
  const allPolicy = read('schemas/cryptanalysis/publication-fields.json');
  const contracts = questionContextContracts(root);
  const policy = createPublicationPolicy(root, {contracts, policy: {...allPolicy,
    documents: Object.fromEntries(Object.keys(contracts).map(key => [key, allPolicy.documents[key]]))}});
  const concepts = new Map();
  const directory = join(root, 'data/questions/concepts');
  if (existsSync(directory)) {
    assert(!lstatSync(directory).isSymbolicLink(), 'Question concepts must not be a symlink');
    for (const file of readdirSync(directory).filter(file => file.endsWith('.json')).sort()) {
      assert(!lstatSync(join(directory, file)).isSymbolicLink(), 'Question concept must not be a symlink');
      const concept = read('data/questions/concepts/' + file);
      assert(validateConcept(concept), `${file}: invalid question concept: ${ajv.errorsText(validateConcept.errors)}`);
      policy.assertPublic('question-concept', concept);
      assert(file === concept.id + '.json' && !concepts.has(concept.id), `${file}: invalid or duplicate concept ID`);
      concepts.set(concept.id, concept);
    }
  }
  function validate(record) {
    if (record.context === undefined) return;
    const context = record.context;
    assert(validateContext(context), `${record.id}: invalid question context: ${ajv.errorsText(validateContext.errors)}`);
    policy.assertPublic('question-context', context);
    const ids = new Set();
    for (const block of [...context.setup ?? [], ...context.definitions ?? [], ...context.examples ?? []]) {
      assert(!ids.has(block.id), `${record.id}: duplicate context block ID ${block.id}`);
      ids.add(block.id);
    }
    for (const id of context.concept_ids ?? []) {
      assert(concepts.has(id), `${record.id}: unknown concept ${id}`);
      assert(!ids.has(id), `${record.id}: local definition shadows shared concept ${id}`);
    }
  }
  return {concepts, validate};
}

function validateQuestionContexts(root) {
  const context = loadQuestionContext(root);
  const directory = join(root, 'data/questions/problems');
  const used = new Set();
  let count = 0;
  for (const file of readdirSync(directory).filter(file => file.endsWith('.json'))) {
    const record = JSON.parse(readFileSync(join(directory, file), 'utf8'));
    context.validate(record);
    if (record.context) count++;
    for (const id of record.context?.concept_ids ?? []) used.add(id);
  }
  for (const id of context.concepts.keys()) assert(used.has(id), `Unused question concept: ${id}`);
  return {contextCount: count, conceptCount: context.concepts.size};
}

module.exports = {loadQuestionContext, validateQuestionContexts};
