import type { SourceTeardown } from '../../types';

// Auto-discover all teardown modules in this directory so multiple AI workers
// can each add src/data/teardowns/<id>.ts without editing any shared registry file.
const modules = import.meta.glob<{ default?: SourceTeardown }>('./*.ts', { eager: true });

export const ALL_TEARDOWNS: SourceTeardown[] = Object.entries(modules)
  .filter(([path]) => path !== './index.ts' && path !== './meta.ts')
  .map(([, mod]) => mod.default)
  .filter((item): item is SourceTeardown => Boolean(item && item.id))
  .sort((a, b) => b.sortOrder - a.sortOrder || a.id.localeCompare(b.id));

export function getTeardownById(id: string): SourceTeardown | undefined {
  const target = id === 'jcode-hosted-continuation-after-tool-work'
    ? 'jcode-hosted-silent-reasoning-retry'
    : id;
  return ALL_TEARDOWNS.find((t) => t.id === target);
}
