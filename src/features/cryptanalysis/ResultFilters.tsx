import {useMemo} from 'react';
import {Filter, Search, X} from 'lucide-react';
import {useLocale} from '../../app/locale';
import type {AnalysisResult} from './types';
import {clearResultFilters, goalLabels, humanize, keyModelLabels, methodLabels, updateResultFilter} from './model';

interface Props {
  name: string;
  records: AnalysisResult[];
  params: URLSearchParams;
  open: boolean;
  moreOpen: boolean;
  update: (change: {filtersOpen?: boolean; moreOpen?: boolean}) => void;
  onChange: (params: URLSearchParams, replace?: boolean) => void;
}

function options<T extends string>(values: T[], label: (key: T) => string = humanize) {
  return Object.fromEntries([...new Set(values)].sort().map(value => [value, label(value)]));
}

function fields(records: AnalysisResult[], zh: boolean) {
  const rounds = [...new Set(records.flatMap(record => record.target.rounds ?? []))].sort((a,b) => a-b);
  return [
    {key: 'rounds', label: zh ? '轮数' : 'Rounds', options: Object.fromEntries(rounds.map(n => [n, zh ? n + ' 轮' : n + ' rounds']))},
    {key: 'goal', label: zh ? '目标' : 'Goal', options: options(records.map(r => r.goal), key => goalLabels[key])},
    {key: 'key_model', label: zh ? '密钥模型' : 'Key model', options: options(records.map(r => r.setting.key_model), key => keyModelLabels[key])},
    {key: 'method', label: zh ? '分析方法' : 'Attack method', options: options(records.map(r => r.display.method), key => methodLabels[key])},
    {key: 'result_scope', label: zh ? '结果范围' : 'Result scope', options: {cost: zh ? '仅成本' : 'Costs only'}},
    {key: 'scope', label: zh ? '轮数范围' : 'Round scope', options: zh ? {full: '完整轮', reduced: '减轮', variable: '可变轮数'} : {full: 'Full round', reduced: 'Reduced round', variable: 'Variable round'}},
    {key: 'computation', label: zh ? '计算模型' : 'Computation', options: zh ? {classical: '经典', quantum: '量子'} : {classical: 'Classical', quantum: 'Quantum'}},
    {key: 'technique', label: zh ? '具体技术' : 'Specific technique', options: options(records.flatMap(r => r.techniques))},
    {key: 'oracle', label: zh ? '预言机访问' : 'Oracle access', options: options(records.flatMap(r => r.setting.oracle_access))},
    {key: 'assessment', label: zh ? '证据' : 'Evidence', options: zh
      ? {author_reported: '作者报告', source_conflict: '来源冲突', witness_checked: '仅核对碰撞见证', not_reproduced: '未尝试复现'}
      : {author_reported: 'Author reported', source_conflict: 'Source conflict', witness_checked: 'Collision witness checked only', not_reproduced: 'Reproduction not attempted'}},
  ] satisfies Field[];
}

interface Field {key: string; label: string; options: Record<string, string>}

export function ResultFilters({name, records, params, open, moreOpen, update, onChange}: Props) {
  const {locale} = useLocale();
  const zh = locale === 'zh';
  const filters = useMemo(() => fields(records, zh), [records, zh]);
  const query = params.get('q') ?? '';
  const active: Field[] = [{key: 'q', label: zh ? '搜索' : 'Search', options: {}}, ...filters].filter(f => params.get(f.key));
  const change = (key: string, value: string, replace = false) => onChange(updateResultFilter(params, key, value), replace);
  const select = ({key, label, options}: Field) => {
    const value = params.get(key) || (key === 'sort' ? 'rounds-desc' : '');
    return <label className="a-filter" key={key}><span>{label}</span>
      <select value={value} onChange={event => change(key, event.target.value)}>
        {key !== 'sort' && <option value="">{zh ? '全部' : 'All'}</option>}
        {value && !Object.prototype.hasOwnProperty.call(options, value) && <option value={value}>{value}</option>}
        {Object.entries(options).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
      </select>
    </label>;
  };
  return <div className="a-result-filters" lang={locale}>
    <label className="a-search"><Search size={17} aria-hidden="true" />
      <span className="sr-only">{zh ? '搜索分析结果' : 'Search analysis results'}</span>
      <input type="search" value={query} placeholder={zh ? `在 ${name} 中搜索…` : `Search within ${name}…`} onChange={event => change('q', event.target.value, true)} />
    </label>
    <button type="button" className="a-mobile-filters a-button a-button-subtle" aria-expanded={open} aria-controls="a-filter-panel" onClick={() => update({filtersOpen: !open})}>
      <Filter size={15} aria-hidden="true" />{zh ? '筛选' : 'Filters'} ({active.length})
    </button>
    <div id="a-filter-panel" className={open ? 'is-open' : undefined}>
      {select({key: 'sort', label: zh ? '排序' : 'Sort', options: zh
        ? {'rounds-desc': '轮数 · 方法 · 年份', 'source-year-desc': '出版年份', 'reviewed-desc': '最近审核', title: '标题'}
        : {'rounds-desc': 'Rounds · method · year', 'source-year-desc': 'Source year', 'reviewed-desc': 'Latest review', title: 'Title'}})}
      <div className="a-filters">{filters.slice(0, 4).map(select)}</div>
      <details className="a-more-filters" open={moreOpen} onToggle={event => {
        if (moreOpen !== event.currentTarget.open) update({moreOpen: event.currentTarget.open});
      }}><summary><Filter size={14} aria-hidden="true" />{zh ? '更多筛选' : 'More Filters'}</summary>
        <div className="a-filters">{filters.slice(4).map(select)}</div>
      </details>
    </div>
    {active.length > 0 && <div className="a-active-filters">
      {active.map(({key, label, options}) => {
        const value = params.get(key)!;
        const title = label + (zh ? '：' : ': ') + (Object.prototype.hasOwnProperty.call(options, value) ? options[value] : value);
        return <button key={key} aria-label={(zh ? '移除' : 'Remove ') + title} onClick={() => change(key, '')}>{title}<X size={13} aria-hidden="true" /></button>;
      })}
      <button className="a-text-button" onClick={() => onChange(clearResultFilters(params))}>{zh ? '清除筛选' : 'Clear filters'}</button>
    </div>}
  </div>;
}
