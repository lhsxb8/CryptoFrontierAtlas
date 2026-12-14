/** Reader-facing counts; storage terms stay in the data model. */
export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function configurationCount(count: number, locale: 'en' | 'zh') {
  return locale === 'zh' ? `${count} 个配置点` : countLabel(count, 'configuration');
}

export function groupCount(count: number, locale: 'en' | 'zh') {
  return locale === 'zh' ? `${count} 个展示组` : countLabel(count, 'group');
}

/** Adapt organization suffixes in group headings; retain the stored title. */
export function resultGroupTitle(title: string): string {
  return title
    .replace(/\bparameter family$/i, 'parameterized results')
    .replace(/\bfamily$/i, 'results')
    .replace(/\bconfigurations$/i, 'parameter choices');
}
