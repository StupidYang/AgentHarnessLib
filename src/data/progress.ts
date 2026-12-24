import { ALL_TEARDOWNS } from './teardowns';

const activeTeardowns = new Set(ALL_TEARDOWNS.map(({ id }) => `teardown:${id}`));
const LEGACY_LESSON_PREFIX = 'lesson:';
const LESSON_PREFIX = 'lesson:v2:';

// Keep old lesson ticks in storage, but do not count them as the rewritten course.
export const lessonCompletionKey = (id: string) => `${LESSON_PREFIX}${id}`;
export const visibleCompletionCount = (ids: Set<string>) =>
  [...ids].filter((id) => {
    if (id.startsWith('teardown:')) return activeTeardowns.has(id);
    return !id.startsWith(LEGACY_LESSON_PREFIX) || id.startsWith(LESSON_PREFIX);
  }).length;
