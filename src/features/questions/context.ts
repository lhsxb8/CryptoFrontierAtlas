import apn from '../../../data/questions/concepts/apn.json';
import ccz from '../../../data/questions/concepts/ccz-equivalence.json';
import trace from '../../../data/questions/concepts/relative-trace.json';
import bent from '../../../data/questions/concepts/bent-functions.json';
import walsh from '../../../data/questions/concepts/walsh-transform.json';
import derivative from '../../../data/questions/concepts/boolean-derivative.json';
import mm from '../../../data/questions/concepts/completed-maiorana-mcfarland.json';

export interface ContextReference {
  label: string;
  url: string;
  edition: string;
  locator: string;
}

export interface ContextBlock {
  id: string;
  kind?: 'definition' | 'construction' | 'proposition' | 'theorem';
  title: string;
  body: string;
  references: ContextReference[];
}

export interface QuestionContext {
  setup?: ContextBlock[];
  definitions?: ContextBlock[];
  concept_ids?: string[];
  examples?: ContextBlock[];
}

// Explicit imports keep the registry equally testable in the browser and Node.
export const concepts = [apn, ccz, trace, bent, walsh, derivative, mm] as ContextBlock[];
const conceptById = new Map(concepts.map(concept => [concept.id, concept]));

export const contextKindLabels = {
  definition: 'Definition', construction: 'Construction', proposition: 'Proposition', theorem: 'Theorem',
} satisfies Record<NonNullable<ContextBlock['kind']>, string>;

export function questionConcepts(context?: QuestionContext): ContextBlock[] {
  return (context?.concept_ids ?? []).map(id => {
    const concept = conceptById.get(id);
    if (!concept) throw new Error('Question definition is unavailable.');
    return concept;
  });
}

export function contextSearchText(context?: QuestionContext) {
  return [...context?.setup ?? [], ...context?.definitions ?? [], ...questionConcepts(context), ...context?.examples ?? []]
    .flatMap(block => [block.title, block.body]).join(' ');
}
