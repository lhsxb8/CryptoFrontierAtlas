interface ResearchSource {
  publication: {kind: string};
  ai_assistance?: {systems: string[]; scope: string};
  formal_verification?: {result_ids: string[]; coverage: string; scope: string}[];
}
export function researchTags(sources: ResearchSource[], resultIds?: string[]): {id: string; label: string; description: string}[];
