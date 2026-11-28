import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spongeFixture} from '../helpers/sponge-fixtures.mjs';
import {resultFixture} from '../helpers/result-model-fixtures.mjs';
import {catalogFixture} from '../helpers/primitive-catalog-fixtures.mjs';
import {writePublicationFixture} from '../helpers/publication-fixtures.mjs';

const require = createRequire(import.meta.url);
const {spongeVariantErrors} = require('../../lib/cryptanalysis/sponge.cjs');
const {semanticErrors, targetErrors, recordVersion, datasetVersion} = require('../../lib/cryptanalysis/result-model.cjs');
const {comparability} = require('../../lib/cryptanalysis/compare.cjs');
const {assertAnalysisCatalogCompatibility} = require('../../lib/node/primitive-catalog.cjs');
const {exportPublishedDataset, validatePublishedDataset} = require('../../lib/node/cryptanalysis/published.cjs');
const Ajv = require('ajv/dist/2020'), ajv = new Ajv({strict:true, allErrors:true});
require('ajv-formats')(ajv);
const validate = ajv.compile(JSON.parse(readFileSync(new URL('../../schemas/cryptanalysis/result.schema.json', import.meta.url))));

test('fixed hashes, exact-length XOFs and original-padding hashes retain their identities', () => {
  for (const options of [{}, {suffix:''}, {xof:true}, {xof:true, d:320}]) {
    const f = spongeFixture(options);
    assert(validate(f.record), ajv.errorsText(validate.errors));
    assert.deepEqual(semanticErrors(f.record), []);
    assert.deepEqual(targetErrors(f.record, f.variant), []);
    assert.deepEqual(spongeVariantErrors(f.variant, f.variants, f.ciphers), []);
  }
  assert.equal(comparability(spongeFixture().record, spongeFixture({suffix:''}).record).comparable, false);
  assert.equal(comparability(spongeFixture({xof:true}).record, spongeFixture({xof:true, d:320}).record).comparable, false);
});

test('sponge catalog checks bind width, rate, capacity, rounds and permutation dependencies', () => {
  for (const mutate of [f=>{f.variant.sponge.capacity_bits++;}, f=>{f.permutation.state_bits++;},
    f=>{f.permutation.full_rounds++;}, f=>{f.ciphers[0].primitive_type='block_cipher';},
    f=>{f.variant.sponge.permutation_variant_id=f.variant.id;}, f=>{f.variant.key_bits=128;},
    f=>{f.variant.block_bits=128;}, f=>{f.variant.compression={};},
    f=>{f.variant.sponge.output_bits=null;}, f=>{f.ciphers[1].primitive_type='block_cipher';}]) {
    const f = spongeFixture(); mutate(f); assert(spongeVariantErrors(f.variant, f.variants, f.ciphers).length);
  }
  const f = spongeFixture({xof:true}); f.variant.sponge.output_bits=64;
  assert(spongeVariantErrors(f.variant, f.variants, f.ciphers).length);
});

test('hash experiments cannot target permutations, guess an XOF length or recover cipher keys', () => {
  const f = spongeFixture();
  assert(targetErrors(f.record, f.permutation).some(e=>e.includes('sponge target')));
  for (const mutate of [r=>{delete r.experiment;}, r=>{r.experiment.construction.name='Other';},
    r=>{r.experiment.construction.definition='Other suffix';}, r=>{r.experiment.construction.output_bits=32;},
    r=>{r.experiment.output.scope='partial';}, r=>{r.setting.key_model='single_secret_key';}]) {
    const r=structuredClone(f.record); mutate(r); assert(targetErrors(r, f.variant).length);
  }
  for (const value of [null, '64', 0, -1, 64.5, 65]) {
    const x = spongeFixture({xof:true}); x.record.experiment.parameters[0].value=value;
    assert(targetErrors(x.record, x.variant).length);
  }
  const x = spongeFixture({xof:true}); x.record.experiment.parameters=[];
  assert(targetErrors(x.record, x.variant).length);
  const old = structuredClone(f.record); old.schema_version='0.11.0';
  assert(semanticErrors(old).some(e=>e.includes('0.12.0')));
  const key = structuredClone(f.record); key.goal='key_recovery'; key.result_kind='key_recovery_attack'; delete key.experiment;
  assert(semanticErrors(key).some(e=>e.includes('Unkeyed')));
});

test('existing compact scientific versions are not upgraded by a new target schema', () => {
  const old = resultFixture(); delete old.schema_version;
  assert.equal(recordVersion(old), '0.11.0');
  const legacy = resultFixture({goal:'key_recovery', kind:'key_recovery_attack'}); delete legacy.schema_version; delete legacy.experiment;
  assert.equal(recordVersion(legacy), '0.10.0');
  const sponge = spongeFixture().record; delete sponge.schema_version;
  assert.equal(recordVersion(sponge), '0.12.0');
  assert.equal(datasetVersion([legacy, old]), '0.11.0');
  assert.equal(datasetVersion([old, sponge]), '0.12.0');
});

test('matching directory instances require a compatible scientific sponge adapter', () => {
  const catalog = catalogFixture(), f = spongeFixture({xof:true});
  assertAnalysisCatalogCompatibility(catalog, f.ciphers, f.variants);
  for (const mutate of [v=>{delete v.sponge;}, v=>{v.sponge.rate_bits++;}, v=>{v.sponge.output_bits=64;},
    v=>{v.sponge.permutation_variant_id='missing';}, v=>{v.full_rounds++;}, v=>{v.key_bits=128;}]) {
    const v=structuredClone(f.variant); mutate(v);
    assert.throws(()=>assertAnalysisCatalogCompatibility(catalog, f.ciphers, [f.permutation, v]));
  }
  // Synthetic IDs with the standardized family name exercise the suffix guard.
  catalog.primitives.find(p=>p.id==='fixture-xof').id='shake';
  catalog.instances.find(i=>i.id===f.variant.id).family_id='shake';
  f.ciphers[1].id='shake'; f.variant.family='shake';
  assert.throws(()=>assertAnalysisCatalogCompatibility(catalog, f.ciphers, f.variants), /suffix mismatch/);
  f.variant.sponge.domain_suffix='1111';
  assertAnalysisCatalogCompatibility(catalog, f.ciphers, f.variants);
});

test('sponge fields export and validate independently, with no inherited permission for nested additions', t => {
  const root=mkdtempSync(join(tmpdir(), 'atlas-sponge-test-')); t.after(()=>rmSync(root,{recursive:true,force:true}));
  const f=writePublicationFixture(root), s=spongeFixture({xof:true});
  const read=name=>JSON.parse(readFileSync(join(f.directory,name),'utf8'));
  f.write('ciphers.json',[...read('ciphers.json'),...s.ciphers]);
  f.write('variants.json',[...read('variants.json'),...s.variants]);
  f.write('results/'+s.record.id+'.json',s.record);
  f.write('manifest.json',{...read('manifest.json'),schema_version:'0.12.0',dataset_version:'0.12.0',records:[f.record.id,s.record.id].sort(),record_count:2});
  const coverage=read('coverage.json'); coverage.family_ids.push(s.variant.family); coverage.included_counts.synthetic++;
  f.write('coverage.json',coverage);
  exportPublishedDataset(root);
  const published=validatePublishedDataset(root).data;
  assert.deepEqual(published.variants.find(v=>v.id===s.variant.id).sponge,s.variant.sponge);
  assert.equal(published.results.find(r=>r.id===s.record.id).experiment.parameters[0].value,64);
  const schemaFile=join(root,'schemas/cryptanalysis/catalog.schema.json');
  const schema=JSON.parse(readFileSync(schemaFile,'utf8'));
  schema.$defs.sponge.properties.curator_message={type:'string'};
  writeFileSync(schemaFile,JSON.stringify(schema));
  assert.throws(()=>exportPublishedDataset(root),/sponge\/curator_message: unclassified/);
  assert.throws(()=>validatePublishedDataset(root),/sponge\/curator_message: unclassified/);
});
