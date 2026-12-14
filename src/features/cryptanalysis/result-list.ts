import { attackBlocks, attackRows, type AttackRow } from './attack-rows';
import { isCostResult, methodLabel, methodLabels, publicationsForResult, type AttackSurface, type ResultFamilyView } from './model';
import type { AnalysisSource } from './types';

export const collections = [
  { id: 'algorithmic', surface: 'algorithmic', label: 'Classical Cryptanalysis' },
  { id: 'quantum', surface: 'algorithmic', label: 'Quantum Cryptanalysis' },
  { id: 'side_channel', surface: 'side_channel', label: 'Side-Channel Analysis' },
  { id: 'fault_injection', surface: 'fault_injection', label: 'Fault-Injection Analysis' },
] as const;
type ResultCollection = typeof collections[number]['id'];

interface SectionRows {
  id: string;
  collection: ResultCollection;
  surface: AttackSurface;
  category: string;
  label: string;
  structural: boolean;
  rows: AttackRow[];
}

const methodOrder = Object.keys(methodLabels);
const rank = (section: SectionRows) => section.structural ? methodOrder.length : methodOrder.indexOf(section.category);
const collectionOrder = collections.map(collection => collection.id);

/** Keep each surface and computation distinct, including quantum-assisted physical results. */
export function resultSections(views: ResultFamilyView[], query = '', sources: AnalysisSource[] = []) {
  const sections = new Map<string, SectionRows>();
  for (const row of attackRows(views, query)) {
    const record = row.view.records[0];
    const structural = !isCostResult(record);
    const method = record.display.method;
    const surface: AttackSurface = record.setting.attack_surface;
    const quantum = record.setting.computation === 'quantum';
    const collection: ResultCollection = surface === 'algorithmic' && quantum ? 'quantum' : surface;
    const category = structural ? 'structural' : method;
    const physicalQuantum = surface !== 'algorithmic' && quantum;
    const id = `${collection}-${physicalQuantum ? 'quantum-' : ''}${category}`;
    const section: SectionRows = sections.get(id) ?? {
      id, collection, surface, category, structural,
      label: `${physicalQuantum ? 'Quantum · ' : ''}${structural ? 'Structural Properties & Bounds' : methodLabel(method, surface)}`, rows: [],
    };
    section.rows.push(row);
    sections.set(id, section);
  }
  return [...sections.values()].sort((a, b) => collectionOrder.indexOf(a.collection) - collectionOrder.indexOf(b.collection)
    || rank(a) - rank(b) || a.label.localeCompare(b.label)).map(section => {
      const records = section.rows.flatMap(row => row.view.records);
      return {...section, blocks: attackBlocks(section.rows), configurations: records.length,
        publications: publicationsForResult({evidence: records.flatMap(record => record.evidence)}, sources).length};
    });
}

export type ResultSection = ReturnType<typeof resultSections>[number];

export function resultList(views: ResultFamilyView[], query: string, sources: AnalysisSource[]) {
  const sections = resultSections(views, query, sources);
  const families = views.filter(view => view.family).length;
  return { sections, families, standalone: views.length - families,
    configurations: sections.reduce((sum, section) => sum + section.configurations, 0),
    groups: sections.reduce((sum, section) => sum + section.blocks.length, 0) };
}

export interface TableState {
  details: string[];
  choices: Record<string, string>;
}

export interface BrowserView extends TableState {
  opened: string[];
  pages: Record<string, number>;
  collapsed: boolean;
  structureView: string;
  filtersOpen: boolean;
  moreOpen: boolean;
}

export function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
}
