import {useEffect, useRef} from 'react';
import {ArrowRight, ArrowUpRight, ChevronDown, Search, X} from 'lucide-react';
import {useLocale, type Locale} from '../../app/locale';
import type {QueryPageProps} from '../../app/atlas/pages';
import {MathText} from '../../components/MathText';
import {aiProgress, problemAnalyses, resultPoints, sources} from '../cryptanalysis/data';
import {resultHref, sourceHref} from '../cryptanalysis/model';
import {problemResultHref} from '../cryptanalysis/ProblemAnalysis';
import {areas, filterProgress, groupByDate, prepareProgress, previewGroups, type ProgressItem} from './model';
import './progress.css';

const papers = prepareProgress(aiProgress, sources);
const tools = [...new Set(papers.flatMap(item => item.tools))].sort();
const statuses = [...new Set(papers.map(item => item.paper.status))];
const latest = previewGroups(papers);

// A source page lists all configurations when a paper has more than one result.
const atlasLinks = new Map<string, string>();
for (const {source_id} of papers) {
  if (!source_id) continue;
  const citesPaper = (record: {evidence: {source_id: string}[]}) =>
    record.evidence.some(ref => ref.source_id === source_id);
  const matches = [
    ...resultPoints.filter(citesPaper).map(record => resultHref(record.id)),
    ...problemAnalyses.flatMap(group => group.results.filter(citesPaper).map(problemResultHref)),
  ];
  atlasLinks.set(source_id, matches.length === 1 ? matches[0] : sourceHref(source_id));
}

function dateLabel(date: string, locale: Locale) {
  if (date.length === 4) return locale === 'zh' ? date + '年' : date;
  const options: Intl.DateTimeFormatOptions = date.length === 7
    ? {month: 'long', year: 'numeric'} : {month: 'short', day: 'numeric'};
  return new Date(date + (date.length === 7 ? '-01' : '') + 'T00:00:00Z')
    .toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-GB', {...options, timeZone: 'UTC'});
}

function paperCount(n: number, locale: Locale) {
  return locale === 'zh' ? n + ' 篇' : n + (n === 1 ? ' paper' : ' papers');
}

// Aligned nodes and nested arcs echo the drafting marks on the three covers.
const arcs = [
  [20, 204, -62, '#9c2639', 10], [84, 316, 58, '#6d3e59', 10], [148, 348, -41, '#b77221', 7],
  [20, 148, 28, '#ae7743', 5], [204, 316, -32, '#56314e', 4],
] as const;
function TimelineArt() {
  return <svg className="progress-art" viewBox="0 0 360 110" aria-hidden="true" fill="none">
    <path d="M4 55H356" stroke="#8d5f59" />
    {Array.from({length: 45}, (_, i) => <path key={i} d={`M${4 + i * 8} 55v${i % 4 ? 4 : 10}`} stroke="#ac917a" />)}
    {arcs.map(([a, b, peak, ink, count]) => <g key={a + '-' + b} stroke={ink}>
      {Array.from({length: count}, (_, i) => {
        const h = 55 + peak * (1 - .085 * i);
        return <path key={i} strokeWidth={i ? .72 : 1.4} opacity={i ? .62 : 1}
          d={`M${a} 55 C${a + (b - a) * .23} ${h} ${b - (b - a) * .22} ${h} ${b} 55`} />;
      })}
    </g>)}
    {[20, 84, 148, 204, 316, 348].map(x => <g key={x} transform={`translate(${x},55)`}>
      <circle r="7" fill="var(--paper)" stroke="var(--plum)" /><circle r="4" fill="var(--accent)" />
    </g>)}
  </svg>;
}

export function LatestProgress() {
  const {locale, text} = useLocale();
  return <section className="progress-lead" aria-label={text.latestProgress}>
    <a className="progress-cover" href="#/ai-progress">
      <TimelineArt />
      <h2>{text.aiProgress}</h2>
      <span>{text.timeline} <ArrowRight size={15} aria-hidden="true" /></span>
    </a>
    <div className="progress-highlights">
      {latest.map(({date, papers: items, more}) => <div key={date} className="progress-headlines">
        <div>
          <time dateTime={date}>{dateLabel(date, locale)}</time>
          {more.length > 0 && <a className="progress-more" href={'#/ai-progress?entry=' + more[0].id}>
            {locale === 'zh' ? '另有 ' + more.length + ' 篇' : '+' + more.length + ' more'}
          </a>}
        </div>
        <div>{items.map(item => <a lang="en" key={item.id} href={'#/ai-progress?entry=' + item.id}>
          <span><MathText text={item.summary} /></span><ArrowUpRight size={16} aria-hidden="true" />
        </a>)}</div>
      </div>)}
    </div>
  </section>;
}

export function AIProgressPage({searchParams, onParamsChange}: QueryPageProps) {
  const {locale, text} = useLocale();
  const areaLabels = {symmetric: text.symmetricArea, asymmetric: text.asymmetricArea, applications: text.applications, foundations: text.foundations};
  const labels = {preprint: text.progressPreprint, published: text.progressPublished, 'technical-report': text.progressReport};
  const selected = searchParams.getAll('area');
  const selectedTools = searchParams.getAll('tool');
  const topic = searchParams.get('topic');
  const status = searchParams.get('status');
  const entry = searchParams.get('entry');
  const visible = filterProgress(papers, searchParams);
  const filters = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!entry) return;
    const target = document.getElementById('progress-' + entry);
    target?.querySelector('button')?.focus({preventScroll: true});
    target?.scrollIntoView({block: 'nearest'});
  }, [entry]);

  function change(key: string, value: string, replace = false) {
    const params = new URLSearchParams(searchParams);
    params.delete('entry');
    if (!value) params.delete(key);
    else if (key === 'area' || key === 'tool') {
      if (params.getAll(key).includes(value)) params.delete(key, value);
      else params.append(key, value);
    } else params.set(key, value);
    onParamsChange(params, replace);
  }
  function selectTag(key: string, value: string) {
    change(key, value);
    filters.current?.focus({preventScroll: true});
    filters.current?.scrollIntoView({block: 'nearest'});
  }
  const reset = () => onParamsChange(new URLSearchParams());

  function row(item: ProgressItem) {
    const expanded = item.id === entry;
    return <article id={'progress-' + item.id} key={item.id} className="progress-item">
      <button className="progress-claim" type="button" aria-expanded={expanded} aria-controls={'paper-' + item.id}
        onClick={() => change('entry', expanded ? '' : item.id, true)}>
        <span lang="en"><MathText text={item.summary} /></span><ChevronDown size={18} aria-hidden="true" />
      </button>
      <div className="progress-meta">
        <div className="progress-tags">
          {item.domains.map(key => <button key={key} aria-pressed={selected.includes(key)}
            onClick={() => selectTag('area', key)}>{areaLabels[key]}</button>)}
          {item.topics.map(tag => <button key={tag} className="progress-topic" aria-pressed={topic === tag}
            onClick={() => selectTag('topic', topic === tag ? '' : tag)}>{tag}</button>)}
          {item.tools.map(tool => <button key={tool} className="progress-tool" aria-pressed={selectedTools.includes(tool)}
            onClick={() => selectTag('tool', tool)}>{tool}</button>)}
          <button className="progress-status" aria-pressed={status === item.paper.status}
            onClick={() => selectTag('status', status === item.paper.status ? '' : item.paper.status)}>{labels[item.paper.status]}</button>
        </div>
        <div className="progress-links">
          <a href={item.paper.url} target="_blank" rel="noopener noreferrer">{text.originalPaper}<ArrowUpRight size={15} aria-hidden="true" /></a>
          {item.source_id && <a href={atlasLinks.get(item.source_id)}>{text.atlasRecord}<ArrowRight size={15} aria-hidden="true" /></a>}
        </div>
      </div>
      <div id={'paper-' + item.id} className="progress-bibliography" hidden={!expanded} lang="en">
        <cite>{item.paper.title}</cite><span>{item.paper.authors.join(' · ')}</span>
      </div>
    </article>;
  }
  return <section className="atlas-page progress-page">
    <header className="progress-heading">
      <h1 tabIndex={-1}>{locale === 'zh' ? text.progressScope : <><span>{text.aiProgress}</span> {text.progressScope}</>}</h1>
      <TimelineArt />
    </header>
    <div className="progress-browse" ref={filters} tabIndex={-1}>
      <div className="progress-areas" role="group" aria-label={text.progressArea}>
        <button aria-pressed={!selected.length} onClick={() => change('area', '')}>{text.allAreas}</button>
        {areas.map(key => <button key={key} aria-pressed={selected.includes(key)} onClick={() => change('area', key)}>{areaLabels[key]}</button>)}
      </div>
      <span role="status">{paperCount(visible.length, locale)} · {text.newest}</span>
    </div>
    <div className="progress-controls">
      <label className="search-box"><Search size={16} aria-hidden="true" />
        <input type="search" aria-label={text.progressSearch} placeholder={text.progressSearch} value={searchParams.get('q') ?? ''}
          onChange={event => change('q', event.target.value, true)} />
      </label>
      <select aria-label={text.aiTools} value="" onChange={event => change('tool', event.target.value)}>
        <option value="" disabled>{selectedTools.length ? text.aiTools + ' (' + selectedTools.length + ')' : text.allTools}</option>
        {tools.map(tool => <option key={tool} value={tool}>{selectedTools.includes(tool) ? '✓ ' : ''}{tool}</option>)}
      </select>
      {(statuses.length > 1 || status) && <select aria-label={text.allStatuses} value={status ?? ''} onChange={event => change('status', event.target.value)}>
        <option value="">{text.allStatuses}</option>
        {statuses.map(key => <option key={key} value={key}>{labels[key]}</option>)}
      </select>}
      <label className="progress-linked"><input type="checkbox" checked={searchParams.get('linked') === '1'}
        onChange={event => change('linked', event.target.checked ? '1' : '')} />{text.withAtlas}</label>
      <button className="progress-reset" onClick={reset}>{text.resetFilters}</button>
    </div>
    {(topic || selectedTools.length > 0) && <div className="progress-tags progress-active">
      {topic && <button className="progress-topic" onClick={() => change('topic', '')}>{topic}<X size={14} /></button>}
      {selectedTools.map(tool => <button className="progress-tool" key={tool} onClick={() => change('tool', tool)}>{tool}<X size={14} /></button>)}
    </div>}
    {groupByDate(visible, 7).map(([month, items]) => <section className="progress-month" key={month}>
      <h2><time dateTime={month}>{dateLabel(month, locale)}</time></h2>
      {groupByDate(items).map(([date, group]) => <div className="progress-day" key={date}>
        <div className="progress-stamp">
          {date.length === 10 && <time dateTime={date}>{dateLabel(date, locale)}</time>}
          {(group.length > 1 || date.length < 10) && <span>{paperCount(group.length, locale)}</span>}
        </div>
        <div>{group.map(row)}</div>
      </div>)}
    </section>)}
    {!visible.length && <div className="atlas-empty"><h2>{text.noPapers}</h2><button onClick={reset}>{text.resetFilters}</button></div>}
  </section>;
}
