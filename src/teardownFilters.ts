import {
  DIFFICULTIES, DOMAINS, FACET_LABELS, MECHANISMS, READING_STATES, SCENARIOS,
  type Facet, type TeardownFilters,
} from './data/teardownTaxonomy.ts';
import { SUBSYSTEM_LABELS } from './data/teardowns/meta.ts';
import type { SourceTeardown, TeardownSubsystem } from './types';

export const FACETS = Object.keys(FACET_LABELS) as Facet[];

export function indexTeardowns(articles: SourceTeardown[]) {
  return articles.map(article => {
    const { repo, subsystem, domain, mechanisms, scenarios, difficulty } = article;
    const values = {
      repo: [repo],
      domain: [domain],
      mechanism: mechanisms,
      scenario: scenarios,
      difficulty: [difficulty],
      language: [...new Set(article.language.split(/\s*[·/]\s*/))],
    };
    const search = [
      ...Object.values(values).flat(), subsystem, SUBSYSTEM_LABELS[subsystem],
      article.title, article.subtitle, article.oneLiner, ...article.keyFindings,
      ...article.sourceFiles.flatMap(file => [file.path, file.symbol]),
    ].join(' ').toLowerCase();
    return { article, values, search };
  });
}

type Index = ReturnType<typeof indexTeardowns>;

export function facetOptions(index: Index): Record<Facet, readonly string[]> {
  const byFrequency = (key: 'repo' | 'language') => {
    const counts = new Map<string, number>();
    for (const { values } of index) {
      for (const value of values[key]) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b));
  };
  return {
    repo: byFrequency('repo'),
    domain: DOMAINS,
    mechanism: MECHANISMS,
    scenario: SCENARIOS,
    language: byFrequency('language'),
    difficulty: DIFFICULTIES,
    progress: READING_STATES,
  };
}

export function parseFilters(params: URLSearchParams, options: ReturnType<typeof facetOptions>) {
  const filters: TeardownFilters = {};
  for (const key of FACETS) {
    const selected = new Set(params.getAll(key));
    const valid = [...selected].filter(value => options[key].includes(value));
    if (valid.length) filters[key] = valid;
  }
  return filters;
}

export function appendFilters(params: URLSearchParams, filters: TeardownFilters = {}) {
  for (const key of FACETS) {
    for (const value of filters[key] ?? []) params.append(key, value);
  }
}

export function toggleFacet(filters: TeardownFilters, key: Facet, value: string): TeardownFilters {
  const picked = filters[key] ?? [];
  return { ...filters, [key]: picked.includes(value) ? picked.filter(v => v !== value) : [...picked, value] };
}

export function filterTeardowns(
  index: Index,
  filters: TeardownFilters,
  query: string,
  subsystem: TeardownSubsystem | 'all',
  completed: Set<string>,
) {
  const counts = new Map<Facet, Map<string, number>>(FACETS.map(key => [key, new Map()]));
  const results: SourceTeardown[] = [];
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const active = FACETS.filter(key => filters[key]?.length);
  for (const { article, values, search } of index) {
    if (subsystem !== 'all' && article.subsystem !== subsystem) continue;
    if (!terms.every(term => search.includes(term))) continue;

    const progress = completed.has('teardown:' + article.id) ? '已研读' : '未研读';
    const fields: Record<Facet, readonly string[]> = { ...values, progress: [progress] };
    // 各维度的计数只受其他维度约束，方便继续添加同组的备选项。
    const missed = active.filter(key => !fields[key].some(value => filters[key]?.includes(value)));
    if (missed.length > 1) continue;
    if (!missed.length) results.push(article);
    for (const key of missed.length ? missed : FACETS) {
      const group = counts.get(key)!;
      for (const value of fields[key]) group.set(value, (group.get(value) ?? 0) + 1);
    }
  }
  return { counts, results };
}
