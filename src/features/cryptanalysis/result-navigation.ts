import {useEffect, useLayoutEffect, useState, type MouseEvent} from 'react';
import {releaseMetadata} from '../primitives/data';
import type {BrowserView, ResultSection} from './result-list';
import {resultFilterKeys} from './model';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface ReadingPosition {
  path: string;
  section?: string;
  kind: 'title' | 'selection' | 'other';
  offset: number;
}
interface Snapshot {
  scope: string;
  view: BrowserView;
  position?: ReadingPosition;
  scrollY: number;
}

export function listQuery(params: URLSearchParams) {
  const query = new URLSearchParams();
  for (const key of [...resultFilterKeys, 'sort']) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  return query.toString();
}

function positionOf(link: HTMLAnchorElement): ReadingPosition {
  return {path: link.hash.split('?')[0], section: link.closest<HTMLElement>('[data-section-id]')?.dataset.sectionId,
    kind: link.classList.contains('a-result-title') ? 'title' : link.closest('.a-selection-bar') ? 'selection' : 'other',
    offset: link.getBoundingClientRect().top};
}

/** Carry the originating entry only along the detail/compare round trip.
 * Native modified clicks and copied URLs always start with an independent view. */
export function followResultLink(event: MouseEvent, navigate: (hash: string) => void) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#/cryptanalysis/"]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const {atlasList, atlasOrigin} = history.state ?? {};
  const detail = /^#\/cryptanalysis\/(results|compare)\//.test(link.hash);
  const back = atlasOrigin && link.hash.startsWith('#/cryptanalysis/ciphers/');
  if ((!detail || (!atlasList && !atlasOrigin)) && !back) return;
  event.preventDefault();
  let origin = atlasOrigin;
  if (atlasList) {
    origin = {...atlasList, position: positionOf(link), scrollY: window.scrollY};
    history.replaceState({...history.state, atlasList: origin}, '');
  }
  history.pushState({...history.state, atlasList: back ? origin : undefined, atlasOrigin: back ? undefined : origin}, '', link.hash);
  navigate(link.hash);
}

function restore(saved: Snapshot | undefined, params: URLSearchParams) {
  const position = saved?.position;
  const results = document.getElementById('a-analysis-results')!;
  const heading = document.getElementById('a-results-heading')!;
  const section = position?.section && document.getElementById('result-section-' + position.section);
  const query = params.get('q')?.trim().toLowerCase();
  const filtered = resultFilterKeys.some(key => params.get(key));
  const link = position
    ? Array.from((section || results.parentElement!).querySelectorAll<HTMLAnchorElement>('a[href]')).find(item =>
      item.hash.split('?')[0] === position.path && positionOf(item).kind === position.kind)
    : query && document.querySelector<HTMLAnchorElement>(`.a-result-title[href^="#/cryptanalysis/results/${CSS.escape(query)}?"]`);
  const focus = link || (section && section.querySelector<HTMLElement>('.a-result-section-toggle'))
    || (filtered || position ? results : heading);
  const align = () => {
    if (position && link) window.scrollBy(0, link.getBoundingClientRect().top - position.offset);
    else if (!position && saved && !link) window.scrollTo(0, saved.scrollY);
    else if (focus === heading) window.scrollTo(0, 0);
    else focus.scrollIntoView({block: link ? 'center' : 'start'});
  };
  focus.focus({preventScroll: true});
  align();
  // The tables measure after fonts load. Allow the wide-equation rows to commit
  // before correcting the offset, unless the reader has already taken control.
  const controller = new AbortController();
  const cancel = () => controller.abort();
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input']) {
    window.addEventListener(type, cancel, {signal: controller.signal, passive: true});
  }
  void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!controller.signal.aborted && focus.isConnected) align();
    cancel();
  })));
  return cancel;
}

export function useResultView(variant: string, query: string, sections: ResultSection[]) {
  const scope = JSON.stringify([releaseMetadata.data_revision, variant, query]);
  const [saved] = useState<Snapshot | undefined>(() => {
    if (typeof window === 'undefined') return undefined;
    const entry: Snapshot | undefined = window.history.state?.atlasList;
    return entry?.scope === scope ? entry : undefined;
  });
  const matching = (opened: string[]) => sections.length === 1 ? [sections[0].id]
    : opened.filter(id => sections.some(section => section.id === id));
  const [current, setCurrent] = useState<{scope: string; view: BrowserView}>(() => ({scope, view: saved?.view ?? {
    opened: matching([]), pages: {}, details: [], choices: {}, collapsed: false, structureView: 'overview', filtersOpen: false, moreOpen: false,
  }}));
  const {view} = current;
  if (current.scope !== scope) {
    setCurrent({scope, view: {...view, pages: {}, opened: matching(view.opened)}});
  }
  const update = (change: Partial<BrowserView>) => setCurrent(previous => ({scope, view: {...previous.view, ...change}}));
  useBrowserLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const cancel = restore(saved, new URLSearchParams(query));
    return () => {cancel(); history.scrollRestoration = previous;};
  }, []);
  useBrowserLayoutEffect(() => {
    const save = (position?: ReadingPosition) => {
      const snapshot: Snapshot = {scope, view, position, scrollY: window.scrollY};
      history.replaceState({...history.state, atlasList: snapshot}, '');
    };
    save(saved?.view === view ? saved.position : undefined);
    const onScrollEnd = () => {
      const current: Snapshot | undefined = history.state?.atlasList;
      if (current?.scope !== scope) return;
      const active = document.activeElement;
      const position = active instanceof HTMLAnchorElement && active.closest('.a-instance-results') ? positionOf(active) : undefined;
      save(position);
    };
    window.addEventListener('scrollend', onScrollEnd);
    return () => window.removeEventListener('scrollend', onScrollEnd);
  }, [view, scope, saved]);
  return {state: view, update};
}
