export const goalLabels: {
  nontrivial_factor: string; complete_factorization: string; large_order_or_factor: string;
  recover_lwe_secret: string; short_vector: string; short_independent_vectors: string; short_integer_solution: string; hardness_reduction: string;
};
export const problemLabels: Record<string, string>;
export function problemResultTitle(record: {title: string; presentation?: {title?: string}}): string;
export function problemResultTitle(record: {title: string; presentation?: {title?: string}} | undefined): string | undefined;
export function sectionFor(record: {result_kind: string; setting: {computation: string}}): 'records' | 'quantum' | 'classical' | 'reductions';
