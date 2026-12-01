'use strict';

// Research provenance is independent of attack settings, peer review and replay.
// A proof attached to one result never certifies another result citing the paper.
function researchTags(sources, resultIds) {
  const tags = [];
  const ai = sources.filter(s => s.ai_assistance);
  if (ai.length) tags.push({id: 'ai', label: 'AI', description: ai.map(s => s.ai_assistance.systems.join(', ') + ': ' + s.ai_assistance.scope).join('\n')});
  if (sources.some(s => s.publication.kind === 'preprint')) tags.push({id: 'preprint', label: 'Preprint', description: 'The cited publication is a preprint. This tag is not a peer-review or correctness assessment.'});
  const proofs = sources.flatMap(s => s.formal_verification ?? []);
  const relevant = resultIds ? proofs.filter(p => resultIds.some(id => p.result_ids.includes(id))) : proofs;
  const covered = !resultIds || resultIds.length > 0 && resultIds.every(id => relevant.some(p => p.result_ids.includes(id)));
  if (relevant.length && covered) {
    const partial = relevant.some(p => p.coverage === 'component');
    tags.push({id: 'lean', label: partial ? 'Lean · Partial' : 'Lean', description: 'Author-reported Lean checks; not independently replayed by Atlas. ' + relevant.map(p => p.scope).join(' ')});
  }
  return tags;
}

function researchAnnotationErrors(sources, records) {
  const errors = [], byId = new Map(records.map(r => [r.id, r]));
  const pinned = (value, revision) => {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && url.pathname.split('/').includes(revision); }
    catch { return false; }
  };
  for (const source of sources) for (const proof of source.formal_verification ?? []) {
    if (!pinned(proof.repository_url, proof.revision) || !pinned(proof.evidence_url, proof.revision)) errors.push(source.id + ': formal artifact URLs must pin the reviewed revision');
    for (const id of proof.result_ids) {
      const record = byId.get(id);
      if (!record?.evidence.some(e => e.source_id === source.id)) errors.push(source.id + ': formal scope must reference a result citing this source');
    }
  }
  return errors;
}
module.exports = {researchTags, researchAnnotationErrors};
