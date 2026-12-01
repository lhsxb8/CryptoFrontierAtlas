import { useId } from 'react';
import { researchTags } from '../../../lib/cryptanalysis/research-tags.cjs';
import type { AnalysisSource } from './types';

export function ResearchTags({sources, resultIds}: {sources: AnalysisSource[]; resultIds?: string[]}) {
  const tooltipId = useId();
  const tags: {id: string; label: string; description: string}[] = researchTags(sources, resultIds);
  if (!tags.length) return null;
  return <div className="a-research-tags" aria-label="Research provenance">{tags.map(tag =>
    <span key={tag.id} data-research-tag={tag.id} className={'a-research-tag a-research-tag-' + tag.id} title={tag.description} tabIndex={0} aria-describedby={tooltipId + tag.id}>
      {tag.label}<span id={tooltipId + tag.id} className="a-research-tooltip" role="tooltip">{tag.description}</span>
    </span>)}</div>;
}

export function ResearchEvidence({source}: {source: AnalysisSource}) {
  if (!source.ai_assistance && !source.formal_verification?.length) return null;
  return <section className="a-research-evidence"><h3>Research Provenance</h3>
    {source.ai_assistance && <p><strong>AI: {source.ai_assistance.systems.join(', ')}</strong> — {source.ai_assistance.scope} <a href={source.ai_assistance.evidence_url} target="_blank" rel="noreferrer">Disclosure</a></p>}
    {source.formal_verification?.map((proof, index) => <div key={index}>
      <h4>{proof.system} · {proof.coverage === 'component' ? 'Component Proof' : 'Scoped Main Result'}</h4>
      <p>{proof.scope}</p><p>Author-reported checks. Atlas has not independently replayed this artifact.</p>
      <p><a href={proof.repository_url} target="_blank" rel="noreferrer">Pinned Proof Artifact</a> · <a href={proof.evidence_url} target="_blank" rel="noreferrer">Verification Scope</a></p>
      <p className="atlas-long-code">Revision: <code>{proof.revision}</code></p>
      <ul>{proof.declarations.map(item => <li key={item}><code>{item}</code></li>)}</ul>
      <ul>{proof.limitations.map(item => <li key={item}>{item}</li>)}</ul>
    </div>)}
  </section>;
}
