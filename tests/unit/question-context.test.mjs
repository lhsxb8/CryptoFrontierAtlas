import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync, symlinkSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const {loadQuestionContext, validateQuestionContexts} = createRequire(import.meta.url)('../../lib/node/question-context.cjs');
const block = (id = 'synthetic-definition') => ({id, title: 'Synthetic definition',
  body: 'An explicit synthetic object for software validation only.',
  references: [{label: 'Synthetic source', url: 'https://example.invalid/source', edition: 'Test edition 1', locator: 'Definition 1, p. 1'}]});
function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'atlas-question-context-'));
  t.after(() => rmSync(directory, {recursive: true, force: true}));
  const write = (file, value) => {
    mkdirSync(dirname(join(directory, file)), {recursive: true});
    writeFileSync(join(directory, file), JSON.stringify(value));
  };
  cpSync(join(root, 'schemas/questions'), join(directory, 'schemas/questions'), {recursive: true});
  write('schemas/cryptanalysis/publication-fields.json', JSON.parse(readFileSync(join(root, 'schemas/cryptanalysis/publication-fields.json'))));
  write('data/questions/concepts/synthetic-concept.json', block('synthetic-concept'));
  write('data/questions/problems/synthetic-question.json', {id: 'synthetic-question', context: {concept_ids: ['synthetic-concept']}});
  return {directory, write, read: file => JSON.parse(readFileSync(join(directory, file)))};
}

test('source-backed question context is optional and reuses declared shared concepts', t => {
  const f = fixture(t), {validate} = loadQuestionContext(f.directory);
  validate({id: 'synthetic-old-question'});
  validate({id: 'synthetic-question', context: {setup: [block()], concept_ids: ['synthetic-concept']}});
  assert.deepEqual(validateQuestionContexts(f.directory), {contextCount: 1, conceptCount: 1});
});

test('rejects empty context, missing evidence, unsafe links and undeclared fields', t => {
  const f = fixture(t), {validate} = loadQuestionContext(f.directory);
  for (const context of [null, {}, {setup: []}, {concept_ids: []}, {setup: [block()], private_note: 'internal'}]) {
    assert.throws(() => validate({id: 'synthetic-question', context}), /invalid question context/);
  }
  for (const change of [
    b => {b.body = ' '.repeat(30);}, b => {b.references = [];},
    b => {delete b.references[0].edition;}, b => {b.references[0].locator = '   ';},
    b => {b.references[0].url = 'javascript:alert(1)';},
    b => {b.references[0].url = 'https://user:secret@example.invalid/';},
    b => {b.references[0].private_note = 'Synthetic internal note';},
  ]) {
    const b = block(); change(b);
    assert.throws(() => validate({id: 'synthetic-question', context: {setup: [b]}}), /invalid question context/);
  }
});

test('mathematical block kinds are optional, explicit and closed', t => {
  const f = fixture(t), {validate} = loadQuestionContext(f.directory);
  for (const kind of ['definition', 'construction', 'proposition', 'theorem']) {
    validate({id: 'synthetic-question', context: {setup: [{...block(), kind}]}});
  }
  for (const kind of ['proof', 'verified', '', null, 1]) {
    assert.throws(() => validate({id: 'synthetic-question', context: {setup: [{...block(), kind}]}}), /invalid question context/);
  }
  f.write('data/questions/concepts/synthetic-concept.json', {...block('synthetic-concept'), kind: 'definition'});
  assert.equal(loadQuestionContext(f.directory).concepts.get('synthetic-concept').kind, 'definition');
});

test('each optional block-kind path needs independent publication permission even when unused', t => {
  const f = fixture(t), original = f.read('schemas/cryptanalysis/publication-fields.json');
  for (const [document, path] of [
    ['question-context', '/setup/*/kind'], ['question-context', '/definitions/*/kind'],
    ['question-context', '/examples/*/kind'], ['question-concept', '/kind'],
  ]) {
    const policy = structuredClone(original);
    policy.documents[document].public = policy.documents[document].public.filter(p => p !== path);
    f.write('schemas/cryptanalysis/publication-fields.json', policy);
    assert.throws(() => loadQuestionContext(f.directory), /kind: unclassified publication field/);
  }
});

test('rejects unknown, duplicate, shadowed and unused definitions', t => {
  const f = fixture(t), {validate} = loadQuestionContext(f.directory);
  assert.throws(() => validate({id: 'q', context: {concept_ids: ['absent']}}), /unknown concept/);
  assert.throws(() => validate({id: 'q', context: {concept_ids: ['synthetic-concept', 'synthetic-concept']}}), /invalid/);
  assert.throws(() => validate({id: 'q', context: {setup: [block()], examples: [block()]}}), /duplicate context block/);
  assert.throws(() => validate({id: 'q', context: {setup: [block('synthetic-concept')], concept_ids: ['synthetic-concept']}}), /shadows shared/);
  f.write('data/questions/concepts/unused.json', block('unused'));
  assert.throws(() => validateQuestionContexts(f.directory), /Unused question concept/);
});

test('concept IDs are bound to filenames and cannot redirect through symlinks', t => {
  const f = fixture(t);
  f.write('data/questions/concepts/wrong-name.json', block('wrong-id'));
  assert.throws(() => loadQuestionContext(f.directory), /invalid or duplicate concept ID/);
  rmSync(join(f.directory, 'data/questions/concepts/wrong-name.json'));
  symlinkSync(join(f.directory, 'data/questions/concepts/synthetic-concept.json'), join(f.directory, 'data/questions/concepts/link.json'));
  assert.throws(() => loadQuestionContext(f.directory), /must not be a symlink/);
});

test('nested optional additions need publication permission even before any record uses them', t => {
  const f = fixture(t), schema = f.read('schemas/questions/context.schema.json');
  schema.$defs.reference.properties.curator_message = {type: 'string'};
  f.write('schemas/questions/context.schema.json', schema);
  assert.throws(() => loadQuestionContext(f.directory), /curator_message: unclassified publication field/);
  const policy = f.read('schemas/cryptanalysis/publication-fields.json');
  for (const key of ['setup', 'definitions', 'examples']) policy.documents['question-context'].internal.push(`/${key}/*/references/*/curator_message`);
  policy.documents['question-concept'].internal.push('/references/*/curator_message');
  f.write('schemas/cryptanalysis/publication-fields.json', policy);
  const {validate} = loadQuestionContext(f.directory), b = block();
  validate({id: 'q', context: {setup: [b]}});
  b.references[0].curator_message = 'Synthetic internal note';
  assert.throws(() => validate({id: 'q', context: {setup: [b]}}), /internal field in public data/);
});
