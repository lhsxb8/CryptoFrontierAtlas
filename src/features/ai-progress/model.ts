import type {AnalysisSource} from '../cryptanalysis/types';

export const areas = ['symmetric', 'asymmetric', 'applications', 'foundations'] as const;
export type Area = typeof areas[number];
type Paper = {title: string; authors: string[]; url: string; status: 'preprint' | 'published' | 'technical-report'};

export type ProgressEntry = {
  id: string;
  date: string;
  summary: string;
  domains: Area[];
  topics: string[];
  tools: string[];
} & ({source_id: string; paper?: never} | {source_id?: never; paper: Paper});

export function prepareProgress(entries: ProgressEntry[], sources: AnalysisSource[]) {
  const byId = new Map(sources.map(source => [source.id, source]));
  return entries.map(entry => {
    const source = entry.source_id ? byId.get(entry.source_id) : undefined;
    const paper: Paper = entry.paper ?? {
      title: source!.title, authors: source!.authors, url: source!.publication.url,
      status: ['preprint', 'submission'].includes(source!.publication.kind) ? 'preprint' : 'published',
    };
    const search = [paper.title, ...paper.authors, paper.url, entry.summary, ...entry.topics, ...entry.tools,
      ...source?.ai_assistance?.systems ?? [], source?.eprint, source?.doi].join(' ').toLowerCase();
    return {...entry, paper, search};
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export type ProgressItem = ReturnType<typeof prepareProgress>[number];

export function filterProgress(items: ProgressItem[], params: URLSearchParams) {
  const selected = params.getAll('area');
  const tools = params.getAll('tool');
  const status = params.get('status');
  const topic = params.get('topic');
  const terms = (params.get('q') ?? '').trim().toLowerCase().split(/\s+/);
  return items.filter(item =>
    (!selected.length || item.domains.some(area => selected.includes(area))) &&
    (!tools.length || item.tools.some(tool => tools.includes(tool))) &&
    (!status || item.paper.status === status) && (!topic || item.topics.includes(topic)) &&
    (params.get('linked') !== '1' || item.source_id) && terms.every(term => item.search.includes(term)));
}

/** A partial date has its own group. Never fill in a missing month or day. */
export function groupByDate(items: ProgressItem[], precision = 10) {
  const groups = new Map<string, ProgressItem[]>();
  for (const item of items) {
    const key = item.date.slice(0, precision);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return [...groups];
}

/** Keep the home preview short and link to any remaining papers on its last date. */
export function previewGroups(items: ProgressItem[]) {
  const headlines = items.slice(0, 2);
  return groupByDate(headlines).map(([date, papers]) => ({
    date, papers, more: items.slice(headlines.length).filter(item => item.date === date),
  }));
}
