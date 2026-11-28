import {resultFixture} from './result-model-fixtures.mjs';

// Deliberately small, synthetic sponges, not cryptanalytic claims or SHA3 parameters.
export function spongeFixture({xof = false, d = 64, suffix = '01'} = {}) {
  const family = xof ? 'fixture-xof' : 'fixture-hash';
  const name = xof ? 'Fixture XOF' : 'Fixture Hash';
  const permutation = {id:'fixture-permutation-256', family:'fixture-permutation', name:'Fixture Permutation', state_bits:256, full_rounds:12, specification_source:'synthetic-model-source'};
  const variant = {id:xof ? 'fixture-xof-128' : 'fixture-hash-64', family, name, full_rounds:12, specification_source:'synthetic-model-source',
    sponge:{permutation_variant_id:permutation.id, state_bits:256, rate_bits:128, capacity_bits:128,
      output_bits:xof ? null : 64, domain_suffix:suffix, padding:'pad10*1', name,
      definition:`Synthetic sponge(M||${suffix}, ${xof ? 'd' : 64})`}};
  const ciphers = [{id:permutation.family, name:'Fixture Permutation', primitive_type:'permutation', aliases:[], description:'Synthetic permutation.'},
    {id:family, name, primitive_type:xof ? 'xof' : 'hash_function', aliases:[], description:'Synthetic sponge.'}];
  const record = resultFixture({id:`synthetic-sponge-${xof ? 'xof' : 'hash'}`, goal:'hash_preimage'});
  record.schema_version = '0.12.0'; record.target.variant_ids = [variant.id];
  record.setting.key_model = 'unkeyed';
  record.experiment = {construction:{type:'sponge_function', name, definition:variant.sponge.definition, output_bits:xof ? d : 64},
    variables:[{name:'M', control:'chosen', domain:'Synthetic padded messages', condition:'Synthetic fixed IV.'}],
    relation:'H(M)=y (synthetic fixture)', output:{scope:'full', bits:xof ? d : 64, mask:null},
    parameters:xof ? [{name:'d', meaning:'Synthetic digest width', domain:'positive integers', value:d}] : [],
    distinctness:'One synthetic message.', reference:'Synthetic ideal public sponge.', unresolved:[]};
  return {record, variant, permutation, ciphers, variants:[permutation, variant]};
}
