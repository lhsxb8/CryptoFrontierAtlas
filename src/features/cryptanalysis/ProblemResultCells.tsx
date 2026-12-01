import { MathText } from '../../components/MathText';
import { goalLabels, problemLabels } from '../../../lib/cryptanalysis/problem-results.cjs';
import { ResourceValue } from './ResourceValue';
import type { ProblemResource, ProblemResult } from './problem-types';

export const costLabels: Record<ProblemResource, string> = {
  time: 'Time / Work', memory: 'Memory', classical_time: 'Classical Work', quantum_calls: 'Quantum Calls',
  gates_per_call: 'Gates per Call', logical_qubits: 'Logical Qubits', oracle_calls: 'Subroutine / Oracle Calls',
  wall_time: 'Elapsed Time', energy: 'Energy',
};
const resourceOrder: ProblemResource[] = ['time', 'classical_time', 'quantum_calls', 'gates_per_call', 'oracle_calls', 'logical_qubits', 'memory', 'wall_time', 'energy'];
export function problemResourceKeys(record: ProblemResult): ProblemResource[] {
  const order = record.experiment ? ['wall_time', ...resourceOrder.filter(key => key !== 'wall_time')] as ProblemResource[] : resourceOrder;
  return order.filter(key => record.resources[key] !== undefined);
}
export const inputLabels = {general_integer: 'General Integers', composite_integer: 'Composite Integers', balanced_semiprime: 'Balanced Semiprimes', special_integer: 'Distinct Prime Exponents', almost_all_integers: 'Almost-All Inputs', named_challenge: 'Named Challenge', general_lattice: 'General Lattices', module_lattice: 'Module Lattices', lwe_distribution: 'LWE Distribution', module_lwe_distribution: 'Module-LWE Distribution', sis_distribution: 'SIS Distribution', module_sis_distribution: 'Module-SIS Distribution'};
const basisLabels = {conditional: 'Conditional', heuristic: 'Heuristic'};

export function ModelTags({record}: {record: ProblemResult}) {
  const basis = record.setting.basis;
  const tags = [
    ...(basis === 'conditional' || basis === 'heuristic' ? [{kind: basis, label: basisLabels[basis]}] : []),
    ...(record.result_kind === 'supporting_result' ? [{kind: 'supporting', label: 'Supporting Result'}] : []),
    ...(record.reduction ? [{kind: 'supporting', label: record.setting.computation === 'quantum' ? 'Quantum Reduction' : 'Classical Reduction'}] : []),
    ...(record.setting.model === 'oracle_assisted' && !record.reduction ? [{kind: 'conditional', label: 'Oracle-Assisted'}] : []),
    ...(record.setting.memory_model ? [{kind: 'quantum', label: {qram: 'qRAM', qraqm: 'QRAQM', no_qram: 'No qRAM'}[record.setting.memory_model]}] : []),
    ...(record.assessment.claim_status === 'source_conflict' ? [{kind: 'conflict', label: 'Source Conflict'}] : []),
  ];
  return tags.length ? <div className="hp-tags" aria-label="Model and Qualifications">{tags.map(tag =>
    <span className={'hp-tag hp-tag-' + tag.kind} key={tag.label}>{tag.label}</span>)}</div> : null;
}

export function Probability({record, detailed = false}: {record: ProblemResult; detailed?: boolean}) {
  const s = record.success;
  return <div className="hp-success" data-success-event={s.metric}>
    {s.status === 'reported' ? <MathText text={s.expression ?? `$${s.relation ?? '='}${s.value}$`} />
      : <span>{s.review?.status === 'pending' ? 'Unresolved' : s.status === 'not_applicable' ? 'Not Applicable' : 'Not Quantified'}</span>}
    {detailed && <><p><MathText text={s.description} /></p><p className="atlas-subtle">{s.review?.scope}</p>
      {s.components?.map(component => <p key={component.metric}><strong>{component.metric}</strong>: <MathText text={component.expression ?? (component.value == null ? 'Not Quantified' : `$${component.relation ?? '='}${component.value}$`)} /> — <MathText text={component.description} /></p>)}</>}
  </div>;
}

export function ProblemScope({record}: {record: ProblemResult}) {
  const conditions = record.presentation?.conditions ?? [record.target.description, ...record.setting.assumptions, ...record.setting.auxiliary_information];
  return <>
    {record.reduction ? <div className="hp-reduction-direction">
      <span>{problemLabels[record.reduction.from.problem_id]} <span aria-label="reduces to">→</span> {problemLabels[record.reduction.to.problem_id]}</span>
      <small>{record.reduction.from.variant} → {record.reduction.to.variant}</small>
    </div> : <span className="hp-input-label">{record.target.instance_name ?? inputLabels[record.target.input_class]}</span>}
    <ul className="hp-conditions">{conditions.map((condition, i) => <li key={i}><MathText text={condition} /></li>)}</ul>
    {record.experiment && <div className="hp-environment"><p><MathText text={record.experiment.hardware} /></p><p><MathText text={record.experiment.software} /></p></div>}
  </>;
}

export function ComplexitySummary({record}: {record: ProblemResult}) {
  const summary = record.presentation?.time_summary;
  return summary ? <div className="hp-complexity-summary"><strong><MathText text={summary.label} /></strong><span><MathText text={summary.condition} /></span></div> : null;
}

export function ProblemResourceValue({record, dimension, detailed = false, showSummary = true}: {record: ProblemResult; dimension: ProblemResource; detailed?: boolean; showSummary?: boolean}) {
  const summary = dimension === 'time' && record.presentation?.time_summary;
  return <div className={'hp-resource-value' + (summary ? ' hp-resource-summarized' : '')}>
    {summary && showSummary && <ComplexitySummary record={record} />}
    <ResourceValue resource={record.resources[dimension]!} expanded={detailed || Boolean(summary)} />
  </div>;
}

export function ProblemGuarantee({record}: {record: ProblemResult}) {
  const summary = record.presentation?.guarantee;
  if (record.experiment) return <div className="hp-outcome"><MathText text={summary ?? record.experiment.reported_outcome} /><small>Source-Reported Outcome</small></div>;
  return <>
    {!record.reduction && <span className="hp-goal">{goalLabels[record.goal]}</span>}
    <Probability record={record} />
    <p className="hp-guarantee-note"><MathText text={summary ?? record.reduction?.guarantee ?? record.success.description} /></p>
  </>;
}
