import type { DeepDiveArticle } from '../types';
import { ANTHROPIC_ARTICLES } from './articlesAnthropic';
import { ENGINEERING_ARTICLES } from './articlesEngineering';
import { GOOGLE_ARTICLES } from './articlesGoogle';
import { OPENAI_ARTICLES } from './articlesOpenAI';

export const ALL_ARTICLES: DeepDiveArticle[] = [
  ...OPENAI_ARTICLES,
  ...ANTHROPIC_ARTICLES,
  ...GOOGLE_ARTICLES,
  ...ENGINEERING_ARTICLES,
];

export const CHRONOLOGICAL_ARTICLES: DeepDiveArticle[] = [...ALL_ARTICLES].sort(
  (a, b) => a.sortOrder - b.sortOrder
);

export function getArticleById(id: string): DeepDiveArticle | undefined {
  return ALL_ARTICLES.find((a) => a.id === id);
}
