'use strict';

const {probabilityErrors} = require('./result-model.cjs');
const contract = require('../../schemas/cryptanalysis/problem-result.schema.json');
const goalLabels = {nontrivial_factor: 'Nontrivial Factor', complete_factorization: 'Complete Factorization', large_order_or_factor: 'Large-Order Element or Factor', recover_lwe_secret: 'Recover LWE Secret', short_vector: 'Short Vector', short_independent_vectors: 'Short Independent Vectors', short_integer_solution: 'Short Integer Solution', hardness_reduction: 'Hardness Reduction'};
const problemLabels = {'integer-factorization': 'Integer Factorization', lwe: 'LWE', 'module-lwe': 'Module-LWE', sis: 'SIS', 'module-sis': 'Module-SIS', svp: 'SVP', sivp: 'SIVP', 'gap-svp': 'GapSVP', cvp: 'CVP', bdd: 'BDD'};
const sectionFor = record => record.result_kind === 'reduction' ? 'reductions' : record.result_kind === 'computation_record' ? 'records'
  : record.setting.computation === 'quantum' ? 'quantum' : 'classical';
const problemResultTitle = record => record?.presentation?.title ?? record?.title;

function problemResultErrors(record) {
  const errors = probabilityErrors(record);
  const factorization = record.target.problem_id === 'integer-factorization';
  if (record.target.kind !== 'hard_problem' || !contract.properties.target.properties.problem_id.enum.includes(record.target.problem_id)) errors.push('Unsupported hard-problem target');
  if (record.schema_version !== (factorization ? 1 : 2)) errors.push('Hard-problem schema version does not match target branch');
  const factorGoals = ['nontrivial_factor', 'complete_factorization', 'large_order_or_factor'];
  if (factorization !== factorGoals.includes(record.goal)) errors.push('Goal does not match hard-problem target');
  const inputs = factorization ? ['general_integer', 'composite_integer', 'balanced_semiprime', 'special_integer', 'almost_all_integers', 'named_challenge']
    : ({lwe: ['lwe_distribution'], 'module-lwe': ['module_lwe_distribution'], sis: ['sis_distribution'], 'module-sis': ['module_sis_distribution']}[record.target.problem_id] ?? ['general_lattice', 'module_lattice']);
  if (!inputs.includes(record.target.input_class)) errors.push('Input class does not match hard-problem target');
  const access = factorization ? 'public_integer' : ['lwe', 'module-lwe'].includes(record.target.problem_id) ? 'public_samples' : ['sis', 'module-sis'].includes(record.target.problem_id) ? 'public_matrix' : 'public_lattice_basis';
  if (record.setting.input_access !== access) errors.push('Input access does not match hard-problem target');
  if (factorization ? !Object.hasOwn(record.target, 'modulus_bits') || !Object.hasOwn(record.target, 'instance_name') : Object.hasOwn(record.target, 'modulus_bits') || Object.hasOwn(record.target, 'instance_name')) errors.push('Integer-only target fields do not match branch');
  const reduction = record.result_kind === 'reduction';
  if (reduction !== Boolean(record.reduction) || reduction !== (record.goal === 'hardness_reduction')) errors.push('Reduction needs explicit directed endpoints and reduction goal');
  if (reduction && record.reduction && record.reduction.to.problem_id !== record.target.problem_id) errors.push('Reduction target must be its oracle endpoint');
  if (reduction && record.reduction) {
    if ([record.reduction.from, record.reduction.to].some(e => !Object.hasOwn(problemLabels, e.problem_id))) errors.push('Unsupported reduction endpoint');
    if (!record.setting.auxiliary_information.length || record.setting.computation === 'classical' && record.setting.model !== 'oracle_assisted') errors.push('Reduction must declare its solver access');
  }
  if (!factorization && !reduction) {
    const goals = {lwe: 'recover_lwe_secret', 'module-lwe': 'recover_lwe_secret', sis: 'short_integer_solution', 'module-sis': 'short_integer_solution', svp: 'short_vector', sivp: 'short_independent_vectors'};
    if (goals[record.target.problem_id] !== record.goal || record.result_kind !== 'algorithm') errors.push('Unsupported lattice algorithm goal');
  }
  for (const field of ['result_kind', 'goal']) if (!contract.properties[field].enum.includes(record[field])) errors.push('Unknown problem ' + field);
  if ((record.goal === 'large_order_or_factor') !== (record.result_kind === 'supporting_result')) errors.push('Disjunctive subroutine requires supporting-result semantics');
  const measured = record.result_kind === 'computation_record';
  if (measured !== Boolean(record.experiment) || measured !== (record.setting.basis === 'experiment')
      || measured !== (record.setting.model === 'measured_implementation')) errors.push('Computation records require an experiment and measured model');
  if (measured && (record.target.modulus_bits === null || !record.target.instance_name)) errors.push('Computation record needs a named, sized input');
  if ((record.setting.model === 'quantum') !== (record.setting.computation === 'quantum')) errors.push('Computation and algorithm model disagree');
  if (record.setting.memory_model && record.setting.computation !== 'quantum') errors.push('Quantum memory model on a classical result');
  if (record.setting.model === 'oracle_assisted' && !record.setting.auxiliary_information.length) errors.push('Oracle access must be specified');
  if (record.setting.basis === 'conditional' && !record.setting.assumptions.length) errors.push('Conditional result requires assumptions');
  if (new Set(record.target.parameters.map(p => p.name)).size !== record.target.parameters.length) errors.push('Duplicate problem parameters');
  if (record.target.parameters.some(p => !p.domain)) errors.push('Problem parameters require domains');
  if (record.success.status !== 'not_applicable' && !record.success.review) errors.push('Success requires a scoped review');
  if (record.success.status === 'reported' && (!record.success.basis || record.success.value === null && !record.success.expression)) errors.push('Reported success requires its value or expression and basis');
  if (measured && record.success.status === 'reported') errors.push('A reported successful computation is not an overall success probability');
  if (record.target.input_class === 'almost_all_integers' && record.success.value !== null) errors.push('Input-density guarantee is not a per-input success probability');
  if ((record.field_conflicts?.length || Object.values(record.resources).some(r => r.status === 'conflict')) && record.assessment.claim_status !== 'source_conflict') errors.push('Unresolved conflict must retain its assessment');
  if (record.presentation) {
    if (record.presentation.evidence.some(e => !record.evidence.some(source => source.source_id === e.source_id))) errors.push('Presentation evidence must cite a source already supporting the result');
    if (record.presentation.time_summary && record.resources.time.status !== 'reported') errors.push('A time summary requires a reported time expression');
  }
  return errors;
}

module.exports = {goalLabels, problemLabels, sectionFor, problemResultErrors, problemResultTitle};
