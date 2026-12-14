import type { ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AnalysisResult, AnalysisSource, CipherVariant } from './types';
import { AttackTable } from './AttackTable';
import { StructuralTable } from './StructuralTable';
import { configurationCount, countLabel, groupCount } from './copy';
import { RESULT_PAGE_SIZE } from './model';
import { collections, toggleId, type BrowserView, type ResultSection, type resultList } from './result-list';

interface SectionProps {
  sources: AnalysisSource[];
  variant: CipherVariant;
  params: URLSearchParams;
  selected: string[];
  onToggle: (id: string) => void;
  renderStructural: (record: AnalysisResult) => ReactNode;
  locale: 'en' | 'zh';
  state: BrowserView;
  update: (change: Partial<BrowserView>) => void;
}

function SectionTable({section, state, update, locale, ...props}: SectionProps & {section: ResultSection}) {
  const {blocks, id} = section;
  const pageCount = Math.ceil(blocks.length / RESULT_PAGE_SIZE);
  const page = Math.min(state.pages[id] ?? 1, pageCount);
  const offset = (page - 1) * RESULT_PAGE_SIZE;
  const visible = blocks.slice(offset, offset + RESULT_PAGE_SIZE);
  const label = `${collections.find(collection => collection.id === section.collection)!.label} · ${section.label}`;
  const zh = locale === 'zh';
  const changePage = (next: number) => {
    update({pages: {...state.pages, [id]: next}});
    document.getElementById(`result-section-${id}`)?.scrollIntoView({block: 'start'});
  };
  return <>
    {section.structural ? <StructuralTable {...props} rows={visible.flatMap(block => block.rows)} renderStatement={props.renderStructural} />
      : <AttackTable {...props} blocks={visible} state={state} update={update} />}
    {pageCount > 1 && <nav className="a-pagination" lang={locale} aria-label={zh ? `${label} 分页` : `${label} pagination`}>
      <span>{zh ? '展示组' : 'Groups'} {offset + 1}–{offset + visible.length} / {blocks.length}</span>
      <div><button className="a-icon-button" aria-label={zh ? `${label} 上一页` : `Previous ${label} page`} disabled={page <= 1} onClick={() => changePage(page - 1)}><ChevronLeft size={17} aria-hidden="true" /></button>
        <span>{zh ? `第 ${page} 页，共 ${pageCount} 页` : `Page ${page} of ${pageCount}`}</span>
        <button className="a-icon-button" aria-label={zh ? `${label} 下一页` : `Next ${label} page`} disabled={page >= pageCount} onClick={() => changePage(page + 1)}><ChevronRight size={17} aria-hidden="true" /></button></div>
    </nav>}
  </>;
}

export function ResultSections({list, ...props}: SectionProps & {list: ReturnType<typeof resultList>}) {
  const {sections, groups, configurations, families, standalone} = list;
  const {locale, state: {opened}, update} = props;
  const zh = locale === 'zh';
  const visibleCollections = collections.filter(collection => sections.some(s => s.collection === collection.id));
  return <div className="a-result-sections">
    <div className="a-list-toolbar" lang={locale}>
      <span role="status">{configurationCount(configurations, locale)} · {groupCount(groups, locale)}</span>
      <details className="a-count-guide"><summary>{zh ? '计数说明' : 'How we count'}</summary>
        <p>{zh ? `按记录 ID 计数。当前范围包含 ${families} 个结果族和 ${standalone} 条独立记录。不同条件下的同一结果族可能拆成多个展示组。分页按组计算，出版条目按出版链接去重。`
          : `Each configuration has a unique record ID. This selection includes ${countLabel(families, 'family', 'families')} and ${countLabel(standalone, 'standalone record')}. A family can appear in several groups under different conditions. Pages count groups. Publications count distinct publication URLs within each section.`}</p>
      </details>
      {sections.length > 0 && <div className="a-section-controls">
        <button className="a-text-button" disabled={sections.every(s => opened.includes(s.id))} onClick={() => update({opened: sections.map(s => s.id)})}>{zh ? '全部展开' : 'Expand all'}</button>
        <button className="a-text-button" disabled={!opened.length} onClick={() => update({opened: []})}>{zh ? '全部收起' : 'Collapse all'}</button>
      </div>}
    </div>
    {visibleCollections.map(collection => <section key={collection.id} className="a-surface-results" data-attack-surface={collection.surface} data-result-collection={collection.id} aria-label={collection.label}>
      <h3 className="a-surface-heading">{collection.label}</h3>
      {sections.filter(section => section.collection === collection.id).map(section => {
        const open = opened.includes(section.id);
        return <section key={section.id} className={`a-result-section${section.structural ? ' a-structural-section' : ''}`} data-section-id={section.id} data-method-category={section.category} id={`result-section-${section.id}`} aria-labelledby={`result-section-heading-${section.id}`}>
          <h4 className="a-result-section-heading" id={`result-section-heading-${section.id}`}><button className="a-result-section-toggle" aria-expanded={open} aria-controls={`result-section-body-${section.id}`} onClick={() => update({opened: toggleId(opened, section.id)})}>
            <ChevronDown size={17} aria-hidden="true" /><span>{section.label}</span>
            <span className="a-result-section-count" lang={locale}>
              <span>{configurationCount(section.configurations, locale)}</span>
              <span>{groupCount(section.blocks.length, locale)}</span>
              <span>{zh ? `${section.publications} 个出版条目` : countLabel(section.publications, 'publication')}</span>
            </span>
          </button></h4>
          <div id={`result-section-body-${section.id}`} className="a-result-section-body" hidden={!open}>
            {open && <SectionTable {...props} section={section} />}
          </div>
        </section>;
      })}</section>)}
  </div>;
}
