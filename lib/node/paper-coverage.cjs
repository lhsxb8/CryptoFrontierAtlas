'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AREAS = ['Open Questions', 'Symmetric Cryptanalysis', 'Asymmetric Cryptanalysis', 'Implementation'];
const START = '<!-- paper-coverage:start -->';
const END = '<!-- paper-coverage:end -->';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function recordIds(records, kind) {
  const ids = new Set();
  for (const record of records) {
    assert(typeof record.id === 'string' && record.id.trim(), `Missing ${kind} ID`);
    assert(!ids.has(record.id), `Duplicate ${kind} ID: ${record.id}`);
    ids.add(record.id);
  }
  return ids;
}

function urlKey(value) {
  const url = new URL(value);
  assert(['http:', 'https:'].includes(url.protocol), 'Paper references require HTTP(S) URLs');
  assert(!url.username && !url.password, 'Credential-bearing paper reference');
  url.protocol = 'https:';
  url.hostname = url.hostname.replace(/^www\./, '');
  url.hash = '';
  return 'url:' + url.href;
}

function identifiers(reference, containerUrls = new Set()) {
  const ids = new Set();
  if (reference.id) ids.add('source:' + reference.id);
  if (reference.doi) ids.add('doi:' + reference.doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').trim().toLowerCase());
  // An annotated version lead is not an unqualified bibliographic identity.
  if (/^\d{4}\/\d+$/.test(reference.eprint || '')) ids.add('eprint:' + reference.eprint.replace(/\/(\d+)$/, (_, n) => '/' + Number(n)));
  for (const value of [reference.url, reference.publication?.url].filter(Boolean)) {
    const url = new URL(value);
    const pathname = decodeURIComponent(url.pathname);
    const doi = pathname.match(/\b(10\.\d{4,9}\/[^?#]+)$/i);
    if (doi && /(?:^|\.)(?:doi\.org|springer\.com|springernature\.com)$/.test(url.hostname)) {
      ids.add('doi:' + doi[1].replace(/\.pdf$/i, '').toLowerCase());
    }
    const eprint = pathname.match(/^\/(?:archive\/)?(\d{4})\/(\d+)(?:\/|\.(?:pdf|ps)|$)/);
    if (eprint && /^eprint\.iacr\.(?:org|asia)$/.test(url.hostname)) ids.add(`eprint:${eprint[1]}/${Number(eprint[2])}`);
    const arxiv = pathname.match(/^\/(?:abs|pdf)\/((?:\d{4}\.\d{4,5}|[a-z-]+\/\d{7}))(?:v\d+)?(?:\.pdf)?$/i);
    if (arxiv && /^(?:www\.)?arxiv\.org$/.test(url.hostname)) ids.add('arxiv:' + arxiv[1].toLowerCase());
    const key = urlKey(value);
    if (!containerUrls.has(key)) ids.add(key);
  }
  if (!ids.size && reference.label) ids.add('label:' + reference.label);
  assert(ids.size, 'A paper reference needs an identity');
  return [...ids];
}

function paperCoverage({sources, questions, symmetricResults, entries, problemResults, identities}) {
  assert.equal(identities.schema_version, 1, 'Unsupported paper identity schema');
  assert.deepEqual(Object.keys(identities).sort(), ['container_urls', 'non_papers', 'same_work', 'schema_version']);
  const containers = new Set(identities.container_urls.map(urlKey));
  assert.equal(containers.size, identities.container_urls.length, 'Duplicate container URL');
  const parent = new Map();
  const find = id => {
    if (!parent.has(id)) parent.set(id, id);
    if (parent.get(id) !== id) parent.set(id, find(parent.get(id)));
    return parent.get(id);
  };
  const union = ids => {
    const first = find(ids[0]);
    for (const id of ids.slice(1)) parent.set(find(id), first);
  };
  const known = new Set();
  const add = reference => {
    const ids = identifiers(reference, containers);
    ids.forEach(id => known.add(id)); union(ids); return ids[0];
  };
  const sourceKeys = new Map();
  const nonPaperKeys = [];
  for (const source of sources) {
    assert(!sourceKeys.has(source.id), 'Duplicate source: ' + source.id);
    const key = add(source); sourceKeys.set(source.id, key);
    if (!['conference', 'journal', 'preprint'].includes(source.publication?.kind)) nonPaperKeys.push(key);
  }
  const questionKeys = questions.flatMap(q => q.source.citations.map(add));
  for (const group of identities.same_work) {
    assert.deepEqual(Object.keys(group).sort(), ['identifiers', 'reason']);
    assert(group.reason.trim() && group.identifiers.length >= 2, 'A work merge needs identities and evidence');
    assert.equal(new Set(group.identifiers).size, group.identifiers.length, 'Duplicate work alias');
    for (const id of group.identifiers) assert(known.has(id), 'Unknown work alias: ' + id);
    union(group.identifiers);
  }
  for (const item of identities.non_papers) {
    assert.deepEqual(Object.keys(item).sort(), ['identifier', 'reason']);
    assert(item.reason.trim() && known.has(item.identifier), 'Unknown non-paper identity: ' + item.identifier);
    nonPaperKeys.push(item.identifier);
  }
  const excluded = new Set(nonPaperKeys.map(find));
  const sourceKey = id => {
    assert(sourceKeys.has(id), 'Unregistered evidence source: ' + id);
    return sourceKeys.get(id);
  };
  const evidence = results => results.flatMap(result => (result.evidence || []).map(e => sourceKey(e.source_id)));
  const categories = [questionKeys, [...evidence(symmetricResults), ...entries.flatMap(e => [sourceKey(e.source_id), ...evidence([e])])], evidence(problemResults), []];
  const works = categories.map(keys => [...new Set(keys.map(find).filter(key => !excluded.has(key)))].sort());
  const questionsById = recordIds(questions, 'question');
  const detailedIds = recordIds(symmetricResults, 'detailed result');
  const entryIds = recordIds(entries, 'compact entry');
  for (const entry of entries) {
    assert(entry.record_id === null || (entry.record_id === entry.id && detailedIds.has(entry.record_id)),
      'Orphan or mismatched detail reference: ' + entry.id);
    assert(entry.record_id !== null || !detailedIds.has(entry.id), 'Compact payload duplicates detail: ' + entry.id);
  }
  // Detailed records and their compact index references represent the same configuration.
  const records = [questionsById.size, new Set([...detailedIds, ...entryIds]).size,
    recordIds(problemResults, 'hard-problem result').size, 0];
  return {areas: AREAS.map((area, i) => ({area, papers: works[i].length, records: records[i]})),
    total: new Set(works.flat()).size};
}

function loadPaperCoverage(root) {
  const base = path.join(root, 'data/cryptanalysis-public');
  const jsonFiles = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => read(path.join(dir, f))) : [];
  const manifest = read(path.join(root, 'data/questions/manifest.json'));
  return paperCoverage({
    sources: read(path.join(base, 'sources.json')),
    questions: manifest.records.map(id => read(path.join(root, 'data/questions/problems', id + '.json'))),
    symmetricResults: read(path.join(base, 'manifest.json')).records.map(id => read(path.join(base, 'results', id + '.json'))),
    entries: fs.readdirSync(path.join(base, 'entries')).filter(f => f.endsWith('.jsonl')).sort().flatMap(f =>
      fs.readFileSync(path.join(base, 'entries', f), 'utf8').split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line))),
    problemResults: jsonFiles(path.join(base, 'problem-results')),
    identities: read(path.join(root, 'data/literature/paper-identities.json')),
  });
}

function coverageTable(coverage) {
  return [START, '| Area | Papers | Questions / Results |', '| --- | ---: | ---: |',
    ...coverage.areas.map(row => `| ${row.area} | ${row.papers} | ${row.records} |`), END].join('\n');
}

function updateReadme(text, coverage) {
  assert.equal(text.split(START).length, 2, 'README needs one paper coverage start marker');
  assert.equal(text.split(END).length, 2, 'README needs one paper coverage end marker');
  const start = text.indexOf(START), end = text.indexOf(END);
  assert(end > start, 'Invalid paper coverage markers');
  return text.slice(0, start) + coverageTable(coverage) + text.slice(end + END.length);
}

module.exports = {identifiers, paperCoverage, loadPaperCoverage, coverageTable, updateReadme};
